"""One-click PDF report. Stub — fills in the basic structure; charts wired in M2."""
import io
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib import colors
import pandas as pd

from .analytics import overview_stats, at_risk_students


def build_pdf_report(df: pd.DataFrame) -> bytes:
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, title="Classroom Analytics Report")
    styles = getSampleStyleSheet()
    story = []

    story.append(Paragraph("Classroom Analytics Report", styles["Title"]))
    story.append(Spacer(1, 12))

    stats = overview_stats(df)
    story.append(Paragraph("Overview", styles["Heading2"]))
    overview_table = Table([
        ["Students", stats["student_count"]],
        ["Topics", stats["topic_count"]],
        ["Assessments", stats["assessment_count"]],
        ["Mean %", f"{stats['mean_pct']:.1%}"],
        ["Median %", f"{stats['median_pct']:.1%}"],
        ["% students below 40%", f"{stats['pct_below_40']:.1%}"],
    ])
    overview_table.setStyle(TableStyle([
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("BACKGROUND", (0, 0), (0, -1), colors.lightgrey),
    ]))
    story.append(overview_table)
    story.append(Spacer(1, 18))

    story.append(Paragraph("At-risk students (mean &lt; 40%)", styles["Heading2"]))
    at_risk = at_risk_students(df, threshold=0.4)
    if at_risk:
        rows = [["student_id", "mean %", "n assessments"]] + [
            [r["student_id"], f"{r['mean_pct']:.1%}", r["n_assessments"]] for r in at_risk
        ]
        t = Table(rows)
        t.setStyle(TableStyle([
            ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
            ("BACKGROUND", (0, 0), (-1, 0), colors.lightgrey),
        ]))
        story.append(t)
    else:
        story.append(Paragraph("None below threshold.", styles["BodyText"]))

    doc.build(story)
    return buf.getvalue()
