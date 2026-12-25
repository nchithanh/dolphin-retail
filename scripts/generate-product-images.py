#!/usr/bin/env python3
"""Generate cohesive studio-style SVG product visuals for Dolphin Retail."""

from pathlib import Path

OUT = Path("/workspace/public/images/products")
OUT.mkdir(parents=True, exist_ok=True)

PALETTES = {
    "pet": ("#E8F3F1", "#D5E8E4", "#0F3D3A", "#1F7A72"),
    "biz": ("#EEF3F8", "#D9E4EF", "#0E2744", "#1D4E89"),
    "ind": ("#F6F0E8", "#EADFCF", "#3F2A14", "#B45309"),
    "glb": ("#EAF4F7", "#D5E7EE", "#0C3A48", "#0E7490"),
}


def svg(bg1, bg2, ink, accent, body, alt=False):
    shift = 18 if alt else 0
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" role="img">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{bg1}"/>
      <stop offset="1" stop-color="{bg2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="38%" r="55%">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="{ink}" flood-opacity="0.16"/>
    </filter>
  </defs>
  <rect width="800" height="800" fill="url(#bg)"/>
  <circle cx="400" cy="310" r="250" fill="url(#glow)"/>
  <ellipse cx="400" cy="668" rx="210" ry="28" fill="{ink}" opacity="0.08"/>
  <g transform="translate({shift} {8 if alt else 0})" filter="url(#shadow)">
    {body}
  </g>
  <g opacity="0.9">
    <circle cx="86" cy="86" r="18" fill="{accent}"/>
    <path d="M78 86c6-10 16-10 22 0-6 8-16 8-22 0z" fill="#fff"/>
  </g>
</svg>
'''


PRODUCTS = {
    "bo-day-dat-phan-quang-vong-co-dem": (
        "pet",
        '''
        <path d="M250 250c40-70 260-70 300 0" fill="none" stroke="#1F7A72" stroke-width="28" stroke-linecap="round"/>
        <path d="M250 250c40-70 260-70 300 0" fill="none" stroke="#F4D58D" stroke-width="8" stroke-dasharray="18 16" stroke-linecap="round"/>
        <rect x="318" y="300" width="164" height="78" rx="39" fill="#123C4A"/>
        <rect x="338" y="318" width="124" height="42" rx="21" fill="#2A9D8F"/>
        <circle cx="400" cy="339" r="10" fill="#F4D58D"/>
        <path d="M400 378v150" stroke="#1F7A72" stroke-width="18" stroke-linecap="round"/>
        <path d="M400 528c0 46 70 46 70 0" fill="none" stroke="#123C4A" stroke-width="16"/>
        <rect x="448" y="500" width="54" height="28" rx="8" fill="#C9A227"/>
        ''',
    ),
    "bong-cao-su-dung-banh-thuong": (
        "pet",
        '''
        <circle cx="400" cy="390" r="150" fill="#D97706"/>
        <circle cx="400" cy="390" r="150" fill="none" stroke="#B45309" stroke-width="10"/>
        <ellipse cx="352" cy="340" rx="46" ry="28" fill="#F6C177" opacity="0.55"/>
        <circle cx="400" cy="390" r="34" fill="#7C2D12"/>
        <circle cx="400" cy="390" r="18" fill="#FDE68A"/>
        <path d="M290 430c40 40 180 40 220 0" fill="none" stroke="#B45309" stroke-width="8" opacity="0.45"/>
        ''',
    ),
    "nha-ve-sinh-meo-kin-khu-mui": (
        "pet",
        '''
        <rect x="210" y="250" width="380" height="280" rx="36" fill="#E7EEF0"/>
        <rect x="210" y="250" width="380" height="70" rx="28" fill="#94A3B8"/>
        <rect x="300" y="360" width="200" height="150" rx="80" fill="#0F3D3A"/>
        <rect x="318" y="378" width="164" height="114" rx="70" fill="#1F2937"/>
        <rect x="470" y="470" width="90" height="18" rx="8" fill="#CBD5E1"/>
        <rect x="548" y="430" width="16" height="90" rx="8" fill="#64748B"/>
        <circle cx="400" cy="285" r="10" fill="#E2E8F0"/>
        ''',
    ),
    "luoc-chai-long-thu-cung-tu-lam-sach": (
        "pet",
        '''
        <rect x="355" y="210" width="90" height="250" rx="28" fill="#F8FAFC"/>
        <rect x="355" y="210" width="90" height="250" rx="28" fill="none" stroke="#123C4A" stroke-width="8"/>
        <rect x="372" y="248" width="56" height="150" rx="12" fill="#1F7A72"/>
        <g fill="#E2E8F0">
          <rect x="378" y="258" width="8" height="130" rx="4"/>
          <rect x="396" y="258" width="8" height="130" rx="4"/>
          <rect x="414" y="258" width="8" height="130" rx="4"/>
        </g>
        <rect x="368" y="460" width="64" height="150" rx="28" fill="#123C4A"/>
        <circle cx="400" cy="430" r="16" fill="#F4D58D"/>
        ''',
    ),
    "giay-in-nhiet-k80x45-thung-50": (
        "biz",
        '''
        <rect x="230" y="250" width="340" height="280" rx="18" fill="#F8FAFC" stroke="#1D4E89" stroke-width="8"/>
        <rect x="250" y="270" width="300" height="50" fill="#1D4E89"/>
        <text x="400" y="303" text-anchor="middle" font-family="Arial" font-size="28" fill="#fff">K80 × 45</text>
        <g>
          <ellipse cx="310" cy="400" rx="42" ry="42" fill="#E2E8F0" stroke="#94A3B8" stroke-width="6"/>
          <ellipse cx="400" cy="400" rx="42" ry="42" fill="#E2E8F0" stroke="#94A3B8" stroke-width="6"/>
          <ellipse cx="490" cy="400" rx="42" ry="42" fill="#E2E8F0" stroke="#94A3B8" stroke-width="6"/>
          <ellipse cx="355" cy="480" rx="42" ry="42" fill="#E2E8F0" stroke="#94A3B8" stroke-width="6"/>
          <ellipse cx="445" cy="480" rx="42" ry="42" fill="#E2E8F0" stroke="#94A3B8" stroke-width="6"/>
        </g>
        ''',
    ),
    "tem-ma-vach-nhiet-50x30": (
        "biz",
        '''
        <ellipse cx="400" cy="300" rx="150" ry="46" fill="#CBD5E1"/>
        <rect x="250" y="300" width="300" height="180" fill="#F8FAFC"/>
        <ellipse cx="400" cy="480" rx="150" ry="46" fill="#E2E8F0" stroke="#94A3B8" stroke-width="6"/>
        <rect x="292" y="340" width="216" height="90" rx="8" fill="#fff" stroke="#1D4E89" stroke-width="4"/>
        <g fill="#0E2744">
          <rect x="312" y="358" width="8" height="54"/>
          <rect x="326" y="358" width="4" height="54"/>
          <rect x="336" y="358" width="10" height="54"/>
          <rect x="352" y="358" width="4" height="54"/>
          <rect x="362" y="358" width="8" height="54"/>
          <rect x="376" y="358" width="14" height="54"/>
          <rect x="396" y="358" width="4" height="54"/>
          <rect x="406" y="358" width="10" height="54"/>
          <rect x="422" y="358" width="6" height="54"/>
          <rect x="434" y="358" width="12" height="54"/>
          <rect x="452" y="358" width="4" height="54"/>
          <rect x="462" y="358" width="8" height="54"/>
        </g>
        ''',
    ),
    "bang-keo-dong-hang-48mm-loc-6": (
        "biz",
        '''
        <g>
          <circle cx="300" cy="340" r="78" fill="#F8FAFC" stroke="#93C5FD" stroke-width="18"/>
          <circle cx="300" cy="340" r="28" fill="#DBEAFE"/>
          <circle cx="430" cy="340" r="78" fill="#F8FAFC" stroke="#93C5FD" stroke-width="18"/>
          <circle cx="430" cy="340" r="28" fill="#DBEAFE"/>
          <circle cx="365" cy="470" r="78" fill="#F8FAFC" stroke="#93C5FD" stroke-width="18"/>
          <circle cx="365" cy="470" r="28" fill="#DBEAFE"/>
        </g>
        <rect x="500" y="300" width="70" height="250" rx="12" fill="#1D4E89"/>
        <rect x="512" y="318" width="46" height="214" rx="8" fill="#BFDBFE" opacity="0.7"/>
        ''',
    ),
    "tui-gui-hang-chong-nuoc-100": (
        "biz",
        '''
        <rect x="250" y="230" width="300" height="360" rx="18" fill="#F8FAFC" stroke="#1D4E89" stroke-width="8"/>
        <rect x="250" y="230" width="300" height="70" rx="18" fill="#1D4E89"/>
        <rect x="286" y="330" width="228" height="18" rx="6" fill="#CBD5E1"/>
        <rect x="286" y="364" width="180" height="14" rx="6" fill="#E2E8F0"/>
        <rect x="286" y="392" width="200" height="14" rx="6" fill="#E2E8F0"/>
        <rect x="286" y="450" width="228" height="90" rx="10" fill="#E0F2FE"/>
        <path d="M250 300h300" stroke="#93C5FD" stroke-width="6" stroke-dasharray="10 8"/>
        ''',
    ),
    "hat-nhua-hdpe-nguyen-sinh-25kg": (
        "ind",
        '''
        <path d="M250 280h300l30 280H220z" fill="#F8FAFC" stroke="#B45309" stroke-width="8"/>
        <path d="M250 280h300l-20-40H270z" fill="#F3E8D8" stroke="#B45309" stroke-width="8"/>
        <text x="400" y="400" text-anchor="middle" font-family="Arial" font-size="42" fill="#3F2A14">HDPE</text>
        <text x="400" y="448" text-anchor="middle" font-family="Arial" font-size="24" fill="#B45309">25 KG · VIRGIN</text>
        <g fill="#E7D3B0">
          <circle cx="300" cy="520" r="10"/>
          <circle cx="340" cy="530" r="10"/>
          <circle cx="380" cy="518" r="10"/>
          <circle cx="430" cy="528" r="10"/>
          <circle cx="480" cy="516" r="10"/>
        </g>
        ''',
    ),
    "hat-nhua-pp-homopolymer-25kg": (
        "ind",
        '''
        <path d="M250 280h300l30 280H220z" fill="#FFFBEB" stroke="#92400E" stroke-width="8"/>
        <path d="M250 280h300l-20-40H270z" fill="#FDE68A" stroke="#92400E" stroke-width="8"/>
        <text x="400" y="400" text-anchor="middle" font-family="Arial" font-size="42" fill="#3F2A14">PP HOMO</text>
        <text x="400" y="448" text-anchor="middle" font-family="Arial" font-size="24" fill="#B45309">25 KG · VIRGIN</text>
        <g fill="#F6E7C1">
          <circle cx="310" cy="522" r="10"/>
          <circle cx="355" cy="530" r="10"/>
          <circle cx="400" cy="518" r="10"/>
          <circle cx="445" cy="528" r="10"/>
          <circle cx="490" cy="516" r="10"/>
        </g>
        ''',
    ),
    "mang-pe-quan-pallet-50cm": (
        "ind",
        '''
        <rect x="250" y="430" width="300" height="120" rx="10" fill="#D6B48A"/>
        <rect x="270" y="400" width="260" height="40" fill="#C4A06A"/>
        <ellipse cx="400" cy="300" rx="150" ry="50" fill="#E0F2FE" stroke="#0369A1" stroke-width="8"/>
        <rect x="250" y="300" width="300" height="150" fill="#BAE6FD" opacity="0.85"/>
        <ellipse cx="400" cy="450" rx="150" ry="50" fill="#7DD3FC" stroke="#0369A1" stroke-width="8"/>
        <ellipse cx="400" cy="300" rx="40" ry="16" fill="#0C4A6E"/>
        ''',
    ),
    "gang-tay-phu-pu-chong-truot": (
        "ind",
        '''
        <path d="M300 250c0-30 40-30 40 0v90h20v-110c0-30 40-30 40 0v110h20v-90c0-30 40-30 40 0v150c0 90-40 150-120 150s-120-60-120-150z" fill="#4B5563"/>
        <path d="M250 430c20 70 70 110 150 110s130-40 150-110c-40 20-90 30-150 30s-110-10-150-30z" fill="#111827"/>
        <path d="M280 455c30 18 80 26 120 26s90-8 120-26" fill="none" stroke="#9CA3AF" stroke-width="8"/>
        ''',
    ),
    "may-hut-bui-mini-khong-day": (
        "glb",
        '''
        <rect x="300" y="230" width="200" height="320" rx="70" fill="#F8FAFC" stroke="#0E7490" stroke-width="8"/>
        <rect x="330" y="270" width="140" height="90" rx="20" fill="#0C3A48"/>
        <circle cx="400" cy="430" r="46" fill="#67E8F9"/>
        <rect x="372" y="500" width="56" height="18" rx="8" fill="#155E75"/>
        <rect x="470" y="300" width="90" height="28" rx="14" fill="#0E7490"/>
        <rect x="548" y="292" width="28" height="44" rx="8" fill="#155E75"/>
        ''',
    ),
    "den-led-cam-bien-usb-c-gan-tu": (
        "glb",
        '''
        <rect x="180" y="300" width="440" height="54" rx="18" fill="#E2E8F0" stroke="#0E7490" stroke-width="6"/>
        <rect x="200" y="314" width="400" height="26" rx="10" fill="#FDE68A"/>
        <rect x="180" y="400" width="440" height="54" rx="18" fill="#E2E8F0" stroke="#0E7490" stroke-width="6"/>
        <rect x="200" y="414" width="400" height="26" rx="10" fill="#FDE68A"/>
        <circle cx="400" cy="520" r="28" fill="#0C3A48"/>
        <circle cx="400" cy="520" r="12" fill="#67E8F9"/>
        ''',
    ),
    "hop-sap-xep-day-o-cam-kieu-nhat": (
        "glb",
        '''
        <rect x="210" y="280" width="380" height="230" rx="24" fill="#E8D3B0" stroke="#8A6232" stroke-width="8"/>
        <rect x="210" y="250" width="380" height="50" rx="16" fill="#F3E6CF" stroke="#8A6232" stroke-width="8"/>
        <rect x="250" y="340" width="90" height="70" rx="10" fill="#1F2937"/>
        <circle cx="275" cy="375" r="8" fill="#F8FAFC"/>
        <circle cx="315" cy="375" r="8" fill="#F8FAFC"/>
        <path d="M360 390c40 40 120 40 170 0" fill="none" stroke="#8A6232" stroke-width="8"/>
        <rect x="500" y="360" width="50" height="18" rx="8" fill="#8A6232"/>
        ''',
    ),
}


def main():
    for slug, (palette, body) in PRODUCTS.items():
        bg1, bg2, ink, accent = PALETTES[palette]
        (OUT / f"{slug}.svg").write_text(svg(bg1, bg2, ink, accent, body, alt=False), encoding="utf-8")
        (OUT / f"{slug}-2.svg").write_text(svg(bg2, bg1, ink, accent, body, alt=True), encoding="utf-8")
    print(f"wrote {len(PRODUCTS) * 2} product images to {OUT}")


if __name__ == "__main__":
    main()
