#!/usr/bin/env python3
"""Build original non-documentary category vectors and a metadata manifest."""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets" / "reference-category"
BASE = """<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675" role="img">
<title>{title}</title><rect width="1200" height="675" rx="28" fill="{base}"/>
<circle cx="1030" cy="125" r="226" fill="{accent}" opacity=".15"/>
<circle cx="155" cy="610" r="190" fill="{accent}" opacity=".10"/>
<g fill="none" stroke="#ffffff" stroke-width="20" stroke-linecap="round" stroke-linejoin="round">{icon}</g>
<path d="M120 548 H1080" stroke="#ffffff" stroke-width="3" opacity=".35"/>
<circle cx="120" cy="548" r="11" fill="{accent}"/><circle cx="1080" cy="548" r="11" fill="{accent}"/>
</svg>"""
DATA = {
 "아름다운학교대상": ("school-award","#153a49","#f0cf76","학교의 변화와 성장을 나타내는 책과 별 도식",'<path d="M335 220 Q465 165 600 240 Q735 165 865 220 V450 Q735 395 600 470 Q465 395 335 450 Z M600 240 V470"/><path d="M600 100 L621 146 L672 152 L635 185 L645 234 L600 210 L555 234 L565 185 L528 152 L579 146 Z" fill="#f0cf76" stroke="none"/>'),
 "ESG·지속가능": ("sustainability","#173b35","#9bd6b0","잎과 순환을 나타내는 지속가능성 개념 도식",'<path d="M600 444 C430 435 400 210 705 155 C722 380 655 423 600 444 Z M600 444 C550 390 505 300 705 155"/><path d="M365 342 A240 240 0 0 1 455 172 M448 135 L455 172 L491 184 M835 340 A240 240 0 0 1 745 514 M738 551 L745 514 L709 503"/>'),
 "AI·에듀테크": ("ai-edtech","#28334d","#89d7ec","연결된 노드와 화면으로 표현한 교육 기술 개념 도식",'<rect x="385" y="190" width="430" height="280" rx="33"/><path d="M600 470 V514 M480 514 H720 M470 320 H730 M600 230 V415"/><circle cx="470" cy="320" r="28" fill="#89d7ec"/><circle cx="600" cy="265" r="28" fill="#89d7ec"/><circle cx="730" cy="320" r="28" fill="#89d7ec"/><circle cx="600" cy="390" r="28" fill="#89d7ec"/>'),
 "지역·현장학교": ("local-school","#31453e","#e1bc79","학교와 마을의 연결을 나타내는 건물 및 점선 도식",'<path d="M320 420 V275 L455 175 L590 275 V420 Z M610 420 V320 H870 V420 Z M405 420 V345 H505 V420 M660 355 H700 M780 355 H820 M560 310 H640" /><path d="M330 475 H870" stroke-dasharray="2 36"/>'),
 "정책·교육청": ("policy-education","#3a3452","#d5c2ff","공공 문서와 확인 표시를 나타내는 교육정책 개념 도식",'<rect x="395" y="155" width="410" height="365" rx="28"/><path d="M475 245 H710 M475 322 H705 M475 400 H610"/><circle cx="802" cy="422" r="90" fill="#3a3452"/><path d="M760 421 L790 451 L844 390" stroke="#d5c2ff"/>'),
 "아름다운학교TV": ("school-tv","#382f3d","#f1b98f","영상 재생 화면과 신호선을 나타내는 방송 개념 도식",'<rect x="355" y="170" width="490" height="330" rx="38"/><path d="M555 265 L700 335 L555 405 Z" fill="#f1b98f" stroke="none"/><path d="M470 540 H730"/>')
}
def main():
    ASSETS.mkdir(parents=True, exist_ok=True)
    manifest = {}
    for category,(slug,base,accent,alt,icon) in DATA.items():
        rel=f"assets/reference-category/{slug}.svg"
        b=BASE.format(title=alt,base=base,accent=accent,icon=icon).encode("utf-8")
        (ROOT/rel).write_bytes(b)
        manifest[category] = {
            "src":rel,"sha256":hashlib.sha256(b).hexdigest(),"kind":"category_reference",
            "alt":alt,"caption":"분야 공통 참고 이미지 · 실제 사건 사진 아님",
            "credit":"아름다운학교신문 자체 제작 분야 도식",
            "reference_for":"category:"+category,"reuse":"category",
            "rights":{"basis":"original","status":"verified","proof_ref":"자체 제작 벡터 원본: build_category_refs.py","checked_on":"2026-12-26","public_use":True},
            "private_data":"none","visual_review":{"status":"verified","reviewed_on":"2026-12-26","event_match":False}
        }
    (ASSETS/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
if __name__=="__main__":main()
