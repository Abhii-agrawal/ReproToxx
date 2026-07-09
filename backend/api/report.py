import io
import os
import uuid
import base64
from datetime import datetime
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from schemas.response import PredictionResponse
from fpdf import FPDF
from PIL import Image

router = APIRouter()

class ScienceReportPDF(FPDF):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.report_uuid = str(uuid.uuid4())
        self.generation_time = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")

    def sanitize_text(self, text):
        if not text:
            return ""
        text = str(text)
        # Replace common Unicode characters that helvetica/latin-1 cannot encode
        replacements = {
            "\u2014": "-",  # em-dash
            "\u2013": "-",  # en-dash
            "\u2018": "'",  # left single quote
            "\u2019": "'",  # right single quote
            "\u201c": '"',  # left double quote
            "\u201d": '"',  # right double quote
            "\u2264": "<=", # less than or equal
            "\u2265": ">=", # greater than or equal
            "\u00b0": " deg ", # degree symbol
            "\u2022": "*",  # bullet point
            "\u00a9": "(c)", # copyright symbol
        }
        for uni_char, ascii_char in replacements.items():
            text = text.replace(uni_char, ascii_char)
        try:
            text.encode("latin-1")
        except UnicodeEncodeError:
            text = text.encode("latin-1", errors="ignore").decode("latin-1")
        return text

    def cell(self, w, h=0, text="", txt="", *args, **kwargs):
        t = text if text != "" else txt
        t = self.sanitize_text(t)
        return super().cell(w, h, text=t, *args, **kwargs)

    def multi_cell(self, w, h=0, text="", txt="", *args, **kwargs):
        t = text if text != "" else txt
        t = self.sanitize_text(t)
        return super().multi_cell(w, h, text=t, *args, **kwargs)

    def header(self):
        # Header strip
        self.set_fill_color(37, 99, 235)  # #2563EB Primary Blue
        self.rect(0, 0, 210, 18, 'F')
        
        self.set_xy(10, 4)
        self.set_text_color(255, 255, 255)
        self.set_font("Helvetica", "B", 12)
        self.cell(0, 10, "DARTToxxAI — Molecular Toxicity Assessment Report", ln=True)
        self.ln(12)

    def footer(self):
        self.set_y(-20)
        self.set_line_width(0.2)
        self.set_draw_color(200, 200, 200)
        self.line(10, self.get_y(), 200, self.get_y())
        
        self.ln(2)
        self.set_font("Helvetica", "I", 8)
        self.set_text_color(100, 100, 100)
        self.cell(0, 5, "DARTToxxAI © 2025 | For Research Purposes Only", align="L")
        self.set_x(10)
        self.cell(0, 5, f"Report ID: {self.report_uuid} | Generated: {self.generation_time}", align="R")

@router.post("/report/pdf")
def generate_pdf_report(result: PredictionResponse):
    """
    Generates a professional scientific PDF report for a prediction result.
    """
    try:
        # Create PDF object
        pdf = ScienceReportPDF()
        pdf.add_page()
        pdf.set_auto_page_break(auto=True, margin=20)
        
        # 1. Document Title
        pdf.set_y(25)
        pdf.set_text_color(15, 23, 42) # Slate 900
        pdf.set_font("Helvetica", "B", 18)
        pdf.cell(0, 10, "Assessment Summary", ln=True)
        
        # Metadata Block
        pdf.set_font("Helvetica", "", 9)
        pdf.set_text_color(100, 100, 100)
        pdf.cell(0, 5, f"Target SMILES: {result.smiles}", ln=True)
        pdf.cell(0, 5, f"Model Architecture: {result.model_version} (500 trees)", ln=True)
        pdf.ln(5)
        
        # 2. Main Columns: Left (Structure), Right (Result Card)
        y_start = pdf.get_y()
        
        # LEFT: 2D Structure Image
        img_temp_path = None
        if result.molecular_image_base64:
            try:
                # Decode base64 PNG
                img_data = base64.b64decode(result.molecular_image_base64)
                img = Image.open(io.BytesIO(img_data))
                # Write to temp file
                img_temp_path = f"temp_structure_{uuid.uuid4().hex}.png"
                img.save(img_temp_path)
                
                # Insert image in PDF
                pdf.image(img_temp_path, x=12, y=y_start, w=70, h=70)
            except Exception as e:
                pdf.set_xy(12, y_start)
                pdf.set_font("Helvetica", "I", 10)
                pdf.cell(70, 70, "[Structure drawing unavailable]", border=1, align="C")
        else:
            pdf.set_xy(12, y_start)
            pdf.set_font("Helvetica", "I", 10)
            pdf.cell(70, 70, "[No structure image provided]", border=1, align="C")
            
        # RIGHT: Result Card
        pdf.set_xy(90, y_start)
        
        # Colored Prediction Badge
        is_toxic = (result.label == 1)
        if is_toxic:
            pdf.set_fill_color(220, 38, 38) # Red-600
            pdf.set_text_color(255, 255, 255)
            badge_text = "TOXIC"
        else:
            pdf.set_fill_color(5, 150, 105) # Emerald-600
            pdf.set_text_color(255, 255, 255)
            badge_text = "NON-TOXIC"
            
        pdf.set_font("Helvetica", "B", 14)
        pdf.cell(110, 10, f" Prediction: {badge_text}", fill=True, ln=True, align="L")
        
        # Details inside Card
        pdf.set_x(90)
        pdf.set_text_color(50, 50, 50)
        pdf.set_font("Helvetica", "", 10)
        pdf.cell(110, 6, f"Confidence Score: {result.confidence:.1f}%", border="LR", ln=True)
        
        pdf.set_x(90)
        pdf.cell(110, 6, f"Toxicity Probability: {result.toxic_probability * 100:.1f}%", border="LR", ln=True)
        
        pdf.set_x(90)
        pdf.cell(110, 6, f"Non-Toxicity Probability: {result.nontoxic_probability * 100:.1f}%", border="LR", ln=True)
        
        # Risk Badge
        risk_color = (220, 38, 38) if "High" in result.risk_level else (5, 150, 105) if "Low" in result.risk_level else (217, 119, 6) # Amber-600
        pdf.set_x(90)
        pdf.set_text_color(*risk_color)
        pdf.set_font("Helvetica", "B", 10)
        pdf.cell(110, 7, f"Risk Classification: {result.risk_level.upper()}", border="LR", ln=True)
        
        # Close the card border
        pdf.set_x(90)
        pdf.cell(110, 2, "", border="LRTB" if pdf.unbreakable else "B", ln=True)
        pdf.ln(10)
        
        # Adjust Y to clear the image height (70pt + margins)
        pdf.set_y(y_start + 75)
        
        # 3. Physicochemical Properties Table (14 key properties)
        pdf.set_text_color(15, 23, 42)
        pdf.set_font("Helvetica", "B", 14)
        pdf.cell(0, 8, "Physicochemical Profile", ln=True)
        pdf.ln(2)
        
        # Table Header
        pdf.set_fill_color(241, 245, 249) # Slate 100
        pdf.set_text_color(71, 85, 105) # Slate 600
        pdf.set_font("Helvetica", "B", 9)
        pdf.cell(60, 7, "Property Name", border=1, fill=True)
        pdf.cell(40, 7, "Calculated Value", border=1, fill=True)
        pdf.cell(90, 7, "Description", border=1, fill=True, ln=True)
        
        # Define the properties to display
        prop_defs = [
            ("Formula", "Formula", "Molecular chemical formula representation"),
            ("MolWt", "Molecular Weight", "Total molecular mass of compound (g/mol)"),
            ("MolLogP", "Octanol-Water LogP", "Lipophilicity index partition coefficient"),
            ("TPSA", "Topological Polar Surface Area", "Molecular surface sum over polar atoms (A^2)"),
            ("NumHDonors", "H-Bond Donors", "Count of hydrogen bond donors"),
            ("NumHAcceptors", "H-Bond Acceptors", "Count of hydrogen bond acceptors"),
            ("NumRotatableBonds", "Rotatable Bonds", "Count of single rotatable molecular bonds"),
            ("HeavyAtomCount", "Heavy Atom Count", "Count of non-hydrogen atoms"),
            ("RingCount", "Ring Count", "Total count of rings"),
            ("NumAromaticRings", "Aromatic Rings", "Count of aromatic molecular rings"),
            ("FractionCSP3", "Fraction CSP3 Carbons", "Ratio of sp3 hybridized carbon atoms"),
            ("NumHeteroatoms", "Heteroatom Count", "Count of N, O, S, P heteroatoms"),
            ("NumSaturatedRings", "Saturated Rings", "Count of non-aromatic saturated rings"),
            ("MolMR", "Molar Refractivity", "Molecular refractivity index measurement")
        ]
        
        pdf.set_font("Helvetica", "", 9)
        pdf.set_text_color(51, 65, 85) # Slate 700
        for key, display_name, desc in prop_defs:
            raw_val = result.molecular_properties.get(key, "N/A")
            # Format float decimals
            if isinstance(raw_val, float):
                val_str = f"{raw_val:.2f}"
            else:
                val_str = str(raw_val)
                
            pdf.cell(60, 6, display_name, border=1)
            pdf.cell(40, 6, val_str, border=1)
            pdf.cell(90, 6, desc, border=1, ln=True)
            
        pdf.ln(8)
        
        # 4. AI Interpretation
        pdf.set_text_color(15, 23, 42)
        pdf.set_font("Helvetica", "B", 14)
        pdf.cell(0, 8, "AI Predictive Analysis & Interpretation", ln=True)
        pdf.ln(2)
        
        # Render text block
        pdf.set_font("Helvetica", "", 10)
        pdf.set_text_color(51, 65, 85)
        # Handle newlines in interpretation
        pdf.multi_cell(0, 5, result.ai_interpretation)
        pdf.ln(8)
        
        # 5. Scientific Disclaimer
        pdf.set_fill_color(254, 242, 242) # Red-50
        pdf.set_draw_color(254, 202, 202) # Red-200
        pdf.set_text_color(153, 27, 27)  # Red-800
        pdf.set_font("Helvetica", "I", 8.5)
        
        pdf.set_line_width(0.3)
        # Render disclaimers in a border box
        disclaimer_text = (
            "Disclaimer: This report is generated by an artificial intelligence predictive model trained "
            "on experimentally validated reproductive toxicity data (DARTQSAR). It is intended for preliminary research "
            "and laboratory screening purposes only. It should not be used as a substitute for in vivo or in vitro "
            "laboratory assays, official regulatory submissions, or clinical assessments. Predictions are probabilistic "
            "in nature and may not apply to all novel chemical scaffolds."
        )
        pdf.multi_cell(0, 4.5, disclaimer_text, border=1, fill=True)
        pdf.ln(5)
        
        # 6. QR Code / Link block in footer area of first page or second page
        # To avoid adding extra external pip packages, we render a highly stylized link banner
        pdf.set_fill_color(248, 250, 252) # Slate-50
        pdf.set_draw_color(226, 232, 240) # Slate-200
        pdf.set_text_color(71, 85, 105)
        pdf.set_font("Helvetica", "B", 9)
        pdf.cell(0, 8, "  To trace research, access code, or verify performance: SCAN / CLICK HERE", border=1, fill=True, ln=True, align="C", link="https://github.com/Abhii-agrawal/DARTToxxAI")

        # Output PDF to bytes
        pdf_bytes = pdf.output(dest='S')
        
        # Clean up temporary molecular image
        if img_temp_path and os.path.exists(img_temp_path):
            try:
                os.remove(img_temp_path)
            except Exception:
                pass
                
        return StreamingResponse(
            io.BytesIO(pdf_bytes),
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename=DARTToxxAI_Report_{pdf.report_uuid[:8]}.pdf"}
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to compile PDF document: {str(e)}"
        )
