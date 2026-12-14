"""Generate branded service illustrations (SVG) for EBAH. 1280x800, yellow + black on warm white."""
import os, math
OUT = os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT, exist_ok=True)

K = '#111111'; Y = '#F5B800'; YL = '#FFE07A'; YS = '#FFF1BF'; W = '#FFFFFF'; G = '#2B2B2B'; GR = '#9A9A94'; GL = '#E8E5DC'
S = f'stroke="{K}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"'
S4 = f'stroke="{K}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"'

def frame(body, blob=(640, 400, 330)):
    cx, cy, r = blob
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800" width="1280" height="800">
<defs>
  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="{K}" stroke-opacity=".055" stroke-width="2"/></pattern>
  <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="{Y}" stop-opacity=".34"/><stop offset="1" stop-color="{Y}" stop-opacity="0"/></radialGradient>
  <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.4" fill="{K}" fill-opacity=".18"/></pattern>
</defs>
<rect width="1280" height="800" fill="#FFFBEF"/>
<rect width="1280" height="800" fill="url(#grid)"/>
<circle cx="{cx}" cy="{cy}" r="{r*1.25}" fill="url(#glow)"/>
<circle cx="{cx}" cy="{cy}" r="{r}" fill="{Y}" fill-opacity=".16"/>
<rect x="70" y="80" width="120" height="120" fill="url(#dots)"/>
<rect x="1090" y="600" width="120" height="120" fill="url(#dots)"/>
<path d="M1110 110h70M1145 75v70" stroke="{Y}" stroke-width="10" stroke-linecap="round"/>
<circle cx="150" cy="660" r="22" fill="none" stroke="{Y}" stroke-width="9"/>
{body}
</svg>'''

def shadow(cx=640, cy=700, rx=400):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="20" fill="{K}" fill-opacity=".09"/>'

files = {}

# 1. Architectural design & planning — floor plan on a sheet, set square, pencil
plan = []
ox, oy = 380, 230  # plan origin
plan.append(f'<rect x="{ox}" y="{oy}" width="480" height="330" fill="{W}" {S} stroke-width="12"/>')
plan.append(f'<rect x="{ox+6}" y="{oy+6}" width="250" height="190" fill="{YS}"/>')
for d in [f'M{ox+260} {oy}V{oy+130}', f'M{ox+260} {oy+190}V{oy+330}', f'M{ox} {oy+200}H{ox+170}', f'M{ox+230} {oy+200}H{ox+260}',
          f'M{ox+260} {oy+150}H{ox+340}', f'M{ox+400} {oy+150}H{ox+480}', f'M{ox+370} {oy+150}V{oy+330}']:
    plan.append(f'<path d="{d}" {S} stroke-width="8" fill="none"/>')
# door swings
for (x, y, a) in [(ox+170, oy+200, 'M{x} {y}a60 60 0 0 0 60 -60'), (ox+260, oy+130, 'M{x} {y}a60 60 0 0 1 60 60')]:
    plan.append(f'<path d="{a.format(x=x, y=y)}" fill="none" stroke="{K}" stroke-width="3" stroke-dasharray="6 6"/>')
# windows
for (x1, y1, x2, y2) in [(ox+70, oy, ox+170, oy), (ox+320, oy, ox+420, oy), (ox+480, oy+200, ox+480, oy+290), (ox, oy+60, ox, oy+150)]:
    plan.append(f'<path d="M{x1} {y1}L{x2} {y2}" stroke="{Y}" stroke-width="14"/>')
# furniture
plan.append(f'<rect x="{ox+40}" y="{oy+40}" width="120" height="50" rx="10" fill="{W}" {S4}/><rect x="{ox+60}" y="{oy+110}" width="80" height="50" rx="6" fill="{Y}" {S4}/>')
plan.append(f'<rect x="{ox+300}" y="{oy+30}" width="140" height="90" rx="8" fill="{W}" {S4}/><rect x="{ox+300}" y="{oy+30}" width="140" height="26" rx="8" fill="{GL}" {S4}/>')
plan.append(f'<circle cx="{ox+120}" cy="{oy+265}" r="34" fill="{W}" {S4}/>')
# dimension line
plan.append(f'<path d="M{ox} {oy-40}H{ox+480}M{ox} {oy-55}v30M{ox+480} {oy-55}v30" {S4} fill="none"/>')
plan.append(f'<rect x="{ox+200}" y="{oy-52}" width="80" height="24" rx="6" fill="{K}"/>')
files['architectural-design'] = frame(f'''
{shadow(640, 700, 420)}
<g transform="rotate(-3 640 400)">
  <rect x="300" y="140" width="680" height="520" rx="14" fill="{W}" {S}/>
  <rect x="300" y="140" width="680" height="520" rx="14" fill="none" stroke="{Y}" stroke-width="3" stroke-opacity=".0"/>
  <path d="M300 600H980" stroke="{GL}" stroke-width="3"/>
  {''.join(plan)}
  <rect x="820" y="610" width="140" height="34" rx="6" fill="{Y}" {S4}/>
</g>
<g transform="rotate(14 960 520)">
  <path d="M880 700L880 430L1110 700Z" fill="{Y}" {S}/>
  <path d="M920 660L920 540L1022 660Z" fill="#FFFBEF" {S4}/>
</g>
<g transform="rotate(-38 300 560)">
  <rect x="150" y="535" width="300" height="46" rx="8" fill="{Y}" {S}/>
  <path d="M450 535L520 558L450 581Z" fill="{YS}" {S}/>
  <path d="M498 551L520 558L498 565Z" fill="{K}"/>
  <rect x="120" y="535" width="40" height="46" rx="8" fill="{G}" {S}/>
</g>''')

# 2. Structural design — RCC frame, foundations, rebar section callout, seismic line
cols = [380, 560, 740]
levels = [640, 480, 320, 180]
st = []
for x in cols:
    st.append(f'<path d="M{x-56} 700h112l-26-50h-60z" fill="{G}" {S}/>')
for y in levels:
    st.append(f'<rect x="{cols[0]-30}" y="{y-14}" width="{cols[-1]-cols[0]+60}" height="28" rx="4" fill="{Y}" {S}/>')
for x in cols:
    st.append(f'<rect x="{x-17}" y="{levels[-1]-14}" width="34" height="{levels[0]-levels[-1]+28}" rx="3" fill="{K}"/>')
for y in levels:
    for x in cols:
        st.append(f'<circle cx="{x}" cy="{y}" r="6" fill="{Y}"/>')
# bracing hint (dashed load arrows)
for x in [470, 650]:
    st.append(f'<path d="M{x} 110v44m-14-16l14 16 14-16" stroke="{K}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
files['structural-design'] = frame(f'''
{shadow(560, 704, 300)}
<path d="M200 735q30-24 60 0t60 0 60 0 60 0 60 0 60 0 60 0 60 0" fill="none" stroke="{Y}" stroke-width="8" stroke-linecap="round"/>
{''.join(st)}
<path d="M757 320L880 260" stroke="{K}" stroke-width="4" stroke-dasharray="8 8"/>
<circle cx="740" cy="320" r="34" fill="none" stroke="{K}" stroke-width="4" stroke-dasharray="8 8"/>
<circle cx="1000" cy="300" r="150" fill="{W}" {S}/>
<rect x="915" y="215" width="170" height="170" rx="6" fill="{GL}" {S}/>
<rect x="937" y="237" width="126" height="126" rx="10" fill="none" stroke="{Y}" stroke-width="9"/>
<path d="M937 270l-16-16M1063 270" stroke="{Y}" stroke-width="9" stroke-linecap="round"/>
{''.join(f'<circle cx="{x}" cy="{y}" r="15" fill="{K}"/>' for x in (960, 1040) for y in (260, 340))}
{''.join(f'<circle cx="{x}" cy="{y}" r="11" fill="{K}"/>' for x, y in ((1000, 260), (1000, 340), (960, 300), (1040, 300)))}
<rect x="1010" y="455" width="150" height="34" rx="17" fill="{K}"/>
<path d="M1030 472h110" stroke="{Y}" stroke-width="6" stroke-dasharray="14 10" stroke-linecap="round"/>
''', blob=(620, 420, 330))

# 3. 3D exterior elevation — isometric modern house + 3D cube icon
def L(u, v):  # left face point (front)
    return (330 + 300*u, 410 + 90*u + 230*v)
def R(u, v):
    return (630 + 300*u, 500 - 90*u + 230*v)
def quad(f, u0, u1, v0, v1):
    pts = [f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)]
    return 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + 'Z'
win = ''
for (u0, u1, v0, v1) in [(.1, .35, .12, .42), (.45, .7, .12, .42), (.1, .35, .58, .88)]:
    win += f'<path d="{quad(L, u0, u1, v0, v1)}" fill="{Y}" {S4}/>'
win += f'<path d="{quad(L, .48, .72, .55, 1)}" fill="{G}" {S4}/>'
for (u0, u1, v0, v1) in [(.12, .42, .12, .42), (.55, .88, .12, .42), (.12, .88, .58, .85)]:
    win += f'<path d="{quad(R, u0, u1, v0, v1)}" fill="{YL}" {S4}/>'
# horizontal floor band
band = f'<path d="M{L(0,.5)[0]} {L(0,.5)[1]}L{L(1,.5)[0]} {L(1,.5)[1]}L{R(1,.5)[0]} {R(1,.5)[1]}" fill="none" stroke="{K}" stroke-width="10"/>'
roof = f'M{L(0,0)[0]-20} {L(0,0)[1]-6}L630 {500-230-0-90+90}'  # unused
top = [(310, 404), (630, 314), (950, 404), (630, 494)]
roofp = 'M' + 'L'.join(f'{x} {y}' for x, y in top) + 'Z'
files['3d-exterior-elevation'] = frame(f'''
{shadow(630, 735, 360)}
<path d="M170 735L630 735M630 735L1100 735" stroke="{K}" stroke-opacity=".15" stroke-width="3"/>
<path d="M330 410L120 360M930 410L1160 360M330 640L120 700M930 640L1160 700" stroke="{K}" stroke-opacity=".18" stroke-width="3" stroke-dasharray="10 10"/>
<path d="{quad(L, 0, 1, 0, 1)}" fill="{W}" {S}/>
<path d="{quad(R, 0, 1, 0, 1)}" fill="{GL}" {S}/>
{win}{band}
<path d="{roofp}" fill="{K}" {S}/>
<path d="M330 410L630 320L930 410" fill="none" stroke="{Y}" stroke-width="6"/>
<path d="M650 300l30 -9" />
<g transform="translate(1035 200)">
  <path d="M0 -70L60 -35L60 35L0 70L-60 35L-60 -35Z" fill="{W}" {S}/>
  <path d="M0 -70L60 -35L0 0L-60 -35Z" fill="{Y}" {S}/>
  <path d="M0 0V70" {S}/>
  <path d="M-95 -20a100 100 0 0 1 150 -75" fill="none" {S}/>
  <path d="M40 -112l18 18-24 8" fill="none" {S}/>
</g>
<g fill="{K}" fill-opacity=".85"><circle cx="230" cy="230" r="8"/><circle cx="262" cy="230" r="8"/><circle cx="294" cy="230" r="8"/></g>
''', blob=(630, 450, 340))

# 4. Interior design — sofa, lamp, frames, plant, rug
files['interior-design'] = frame(f'''
<path d="M120 610H1160" stroke="{K}" stroke-width="6"/>
<ellipse cx="640" cy="650" rx="380" ry="40" fill="{YS}" {S4}/>
<rect x="430" y="170" width="170" height="130" rx="6" fill="{W}" {S}/><path d="M446 286l50-60 35 38 22-22 36 44z" fill="{Y}" {S4}/><circle cx="560" cy="210" r="14" fill="{K}"/>
<rect x="630" y="150" width="120" height="150" rx="6" fill="{W}" {S}/><path d="M650 280c20-60 60-80 80-40" fill="none" stroke="{Y}" stroke-width="10" stroke-linecap="round"/>
<rect x="780" y="200" width="100" height="100" rx="50" fill="{Y}" {S}/>
<rect x="380" y="380" width="520" height="140" rx="40" fill="{G}" {S}/>
<rect x="350" y="470" width="580" height="120" rx="30" fill="{K}" {S}/>
<rect x="320" y="420" width="90" height="180" rx="40" fill="{G}" {S}/>
<rect x="870" y="420" width="90" height="180" rx="40" fill="{G}" {S}/>
<rect x="420" y="460" width="210" height="60" rx="22" fill="{W}" {S4}/><rect x="650" y="460" width="210" height="60" rx="22" fill="{W}" {S4}/>
<rect x="470" y="400" width="90" height="80" rx="20" fill="{Y}" {S4} transform="rotate(-10 515 440)"/>
<rect x="720" y="400" width="90" height="80" rx="20" fill="{YL}" {S4} transform="rotate(8 765 440)"/>
<path d="M380 590v24M900 590v24" {S} />
<path d="M1060 610V300" {S}/><path d="M1020 612h80" {S}/>
<path d="M1000 300h120l-24-90h-72z" fill="{Y}" {S}/>
<path d="M1010 302l-40 300h180l-40-300z" fill="{Y}" fill-opacity=".14"/>
<path d="M190 612l-20-110h120l-20 110z" fill="{K}" {S}/>
<path d="M230 500C200 430 150 410 150 360c40 10 80 60 80 140z" fill="#3F7D4E" {S4}/>
<path d="M230 500C250 410 300 380 320 330c10 60-30 130-90 170z" fill="#5A9B5F" {S4}/>
<path d="M230 500C230 420 230 360 240 290c30 60 20 150-10 210z" fill="#3F7D4E" {S4}/>
''', blob=(640, 420, 340))

# 5. Construction & site supervision — crane, hard hat, clipboard
lattice = ''.join(f'<path d="M262 {y}L298 {y+40}M298 {y}L262 {y+40}" stroke="{K}" stroke-width="3"/>' for y in range(200, 680, 40))
files['construction-supervision'] = frame(f'''
{shadow(640, 704, 430)}
<rect x="262" y="180" width="36" height="520" fill="none" {S4}/>{lattice}
<path d="M180 180H700" {S}/><path d="M220 180L280 120L300 180M280 120L620 180" fill="none" {S4}/>
<rect x="190" y="180" width="60" height="40" fill="{K}"/>
<path d="M600 180V300" stroke="{K}" stroke-width="4"/><path d="M590 300h20v14a10 10 0 1 1 -20 0" fill="none" {S4}/>
<rect x="560" y="330" width="80" height="40" fill="{Y}" {S4}/>
<path d="M430 560a210 210 0 0 1 420 0z" fill="{Y}" {S}/>
<path d="M600 360q40-12 80 0v200h-80z" fill="{YL}" {S}/>
<rect x="380" y="556" width="520" height="54" rx="26" fill="{Y}" {S}/>
<path d="M470 470q30-80 110-110M800 470q-30-80-110-110" fill="none" stroke="{K}" stroke-width="4" stroke-opacity=".35"/>
<g transform="rotate(6 1000 440)">
  <rect x="880" y="250" width="240" height="360" rx="16" fill="{G}" {S}/>
  <rect x="902" y="290" width="196" height="300" rx="6" fill="{W}" {S4}/>
  <rect x="950" y="232" width="100" height="44" rx="12" fill="{Y}" {S}/>
  {''.join(f'<path d="M925 {y}l12 12 22-24" fill="none" stroke="{Y}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M975 {y+6}h100" stroke="{K}" stroke-width="6" stroke-linecap="round"/>' for y in (330, 395, 460))}
  <rect x="922" y="517" width="26" height="26" rx="4" fill="none" {S4}/><path d="M975 530h70" stroke="{GR}" stroke-width="6" stroke-linecap="round"/>
</g>
''', blob=(640, 430, 330))

# 6. Estimation & BOQ — document with table, calculator, coins
rows = ''
for i, y in enumerate(range(290, 600, 50)):
    rows += f'<path d="M330 {y}H700" stroke="{GL}" stroke-width="4"/>'
    rows += f'<rect x="345" y="{y+14}" width="{150 - (i*17) % 60}" height="14" rx="7" fill="{GR}"/>'
    rows += f'<rect x="{620 - (i*13) % 30}" y="{y+14}" width="{60 + (i*13) % 30}" height="14" rx="7" fill="{Y if i % 2 == 0 else K}"/>'
files['estimation-boq'] = frame(f'''
{shadow(640, 704, 400)}
<g transform="rotate(-4 515 420)">
  <rect x="310" y="150" width="410" height="530" rx="14" fill="{W}" {S}/>
  <rect x="330" y="180" width="200" height="22" rx="11" fill="{K}"/><rect x="330" y="214" width="130" height="14" rx="7" fill="{GR}"/>
  <rect x="330" y="246" width="370" height="40" rx="6" fill="{K}"/><rect x="345" y="259" width="90" height="14" rx="7" fill="{Y}"/><rect x="615" y="259" width="70" height="14" rx="7" fill="{Y}"/>
  <path d="M600 246V600" stroke="{GL}" stroke-width="4"/>
  {rows}
  <rect x="520" y="610" width="180" height="46" rx="8" fill="{Y}" {S4}/>
</g>
<rect x="690" y="300" width="270" height="380" rx="28" fill="{K}" {S}/>
<rect x="718" y="330" width="214" height="80" rx="12" fill="{YS}"/>
<rect x="800" y="356" width="110" height="28" rx="6" fill="{K}" fill-opacity=".8"/>
{''.join(f'<rect x="{718 + c*57}" y="{432 + r*58}" width="44" height="44" rx="10" fill="{Y if (r, c) in ((3, 3), (2, 3)) else W}"/>' for r in range(4) for c in range(4))}
{''.join(f'<ellipse cx="1080" cy="{y}" rx="70" ry="22" fill="{Y}" {S4}/><path d="M1010 {y}v-22M1150 {y}v-22" {S4}/>' for y in (680, 652, 624, 596))}
<ellipse cx="1080" cy="574" rx="70" ry="22" fill="{YL}" {S4}/>
<path d="M1062 560h36M1062 572h36M1070 560c30 0 30 24 0 24l26 14" fill="none" stroke="{K}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
''', blob=(660, 420, 330))

# 7. Land survey — total station on tripod, prism pole, plot boundary, contours
files['land-survey'] = frame(f'''
<path d="M160 560c120-40 260-30 380 10M140 620c160-50 320-40 470 10M200 500c90-30 190-20 280 10" fill="none" stroke="{K}" stroke-opacity=".22" stroke-width="4" stroke-dasharray="12 10"/>
<path d="M300 700L520 590L1080 620L960 735Z" fill="{YS}" stroke="{K}" stroke-width="4" stroke-dasharray="14 10"/>
{''.join(f'<circle cx="{x}" cy="{y}" r="13" fill="{Y}" {S4}/>' for x, y in ((300, 700), (520, 590), (1080, 620), (960, 735)))}
<path d="M520 420L420 700M520 420L540 720M520 420L640 690" {S}/>
<path d="M455 600h130" stroke="{K}" stroke-width="4"/>
<rect x="470" y="400" width="100" height="26" rx="6" fill="{K}"/>
<rect x="455" y="260" width="130" height="140" rx="18" fill="{Y}" {S}/>
<rect x="480" y="230" width="80" height="34" rx="10" fill="{G}" {S4}/>
<circle cx="560" cy="320" r="30" fill="{K}"/><circle cx="560" cy="320" r="13" fill="{W}"/><circle cx="566" cy="314" r="5" fill="{Y}"/>
<rect x="475" y="300" width="40" height="60" rx="6" fill="{YS}" {S4}/>
<path d="M590 320L980 262" stroke="{Y}" stroke-width="5" stroke-dasharray="16 10"/>
<path d="M1000 260V720" {S}/>
<path d="M1000 300V720" stroke="{Y}" stroke-width="6" stroke-dasharray="40 40"/>
<circle cx="1000" cy="262" r="34" fill="{W}" {S}/><circle cx="1000" cy="262" r="16" fill="{Y}" {S4}/>
<path d="M985 720h30" {S}/>
''', blob=(640, 420, 330))

# 8. Soil testing — drill rig, soil layers, borehole, magnifier
layers = [('#5B8C51', 430, 450), ('#D8B47A', 450, 530), ('#B98A55', 530, 610), ('#8E6A45', 610, 680), ('#5E4A36', 680, 760)]
lay = ''.join(f'<rect x="150" y="{a}" width="980" height="{b-a}" fill="{c}"/>' for c, a, b in layers)
pebbles = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{r*0.7}" fill="{K}" fill-opacity=".25"/>' for x, y, r in
                  ((220, 490, 8), (330, 510, 6), (760, 480, 9), (900, 500, 7), (1040, 470, 8), (260, 580, 9), (420, 560, 7), (860, 590, 10), (980, 560, 6), (300, 650, 11), (780, 650, 8), (1060, 640, 9), (200, 720, 10), (900, 720, 12), (1080, 730, 8)))
files['soil-testing'] = frame(f'''
<clipPath id="ground"><rect x="150" y="430" width="980" height="330" rx="24"/></clipPath>
<g clip-path="url(#ground)">{lay}{pebbles}
  <path d="M150 600q60-14 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0" fill="none" stroke="#4FA3D9" stroke-width="5" stroke-dasharray="14 10"/>
  <rect x="456" y="430" width="48" height="300" fill="#FFFBEF" {S4}/>
  {''.join(f'<rect x="466" y="{y}" width="28" height="44" rx="4" fill="{c}" {S4}/>' for y, c in ((460, '#D8B47A'), (540, '#B98A55'), (620, '#8E6A45')))}
</g>
<rect x="150" y="430" width="980" height="330" rx="24" fill="none" {S}/>
<path d="M480 110L380 432M480 110L580 432" {S}/>
<path d="M415 320h130M440 220h80" stroke="{K}" stroke-width="4"/>
<path d="M480 110V432" stroke="{Y}" stroke-width="12"/>
<rect x="455" y="90" width="50" height="30" rx="6" fill="{K}"/>
<rect x="540" y="340" width="130" height="90" rx="12" fill="{Y}" {S}/>
<rect x="560" y="360" width="50" height="30" rx="5" fill="{K}"/><circle cx="640" cy="375" r="12" fill="{W}" {S4}/>
<rect x="350" y="418" width="340" height="18" rx="6" fill="{K}"/>
<circle cx="900" cy="270" r="110" fill="{W}" {S}/>
<clipPath id="lens"><circle cx="900" cy="270" r="98"/></clipPath>
<g clip-path="url(#lens)"><rect x="790" y="160" width="220" height="220" fill="#D8B47A"/>
{''.join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" {S4}/>' for x, y, r, c in ((850, 220, 22, '#B98A55'), (920, 210, 16, '#8E6A45'), (960, 270, 24, '#B98A55'), (880, 290, 26, '#8E6A45'), (830, 300, 14, '#5E4A36'), (940, 340, 20, '#5E4A36')))}</g>
<path d="M978 348L1070 440" stroke="{K}" stroke-width="26" stroke-linecap="round"/><path d="M978 348L1070 440" stroke="{Y}" stroke-width="12" stroke-linecap="round"/>
''', blob=(700, 380, 330))

# 9. Building materials — bricks, cement bags, TMT bars, paver blocks
bricks = ''
for r in range(4):
    for c in range(4 - (r % 2)):
        x = 180 + c * 92 + (46 if r % 2 else 0); y = 600 - r * 46
        bricks += f'<rect x="{x}" y="{y}" width="88" height="42" rx="5" fill="#C8643B" {S4}/><path d="M{x+10} {y+30}h20" stroke="#9E4A2A" stroke-width="4" stroke-linecap="round"/>'
def bag(x, y, w=230, h=130, rot=0):
    return (f'<g transform="rotate({rot} {x+w/2} {y+h/2})"><path d="M{x} {y+20}q{w/2} -30 {w} 0v{h-40}q-{w/2} 30 -{w} 0z" fill="#D9D6CE" {S}/>'
            f'<path d="M{x} {y+h/2-14}q{w/2} -12 {w} 0v34q-{w/2} -12 -{w} 0z" fill="{Y}" stroke="{K}" stroke-width="4"/>'
            f'<circle cx="{x+w/2}" cy="{y+h/2+4}" r="14" fill="{K}"/></g>')
bars = ''
for i in range(7):
    y = 676 - i * 10 - (i % 2) * 4
    bars += f'<path d="M520 {y}L1110 {y-60}" stroke="{G}" stroke-width="12" stroke-linecap="round"/><path d="M520 {y}L1110 {y-60}" stroke="#6B6B66" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>'
pav = ''
def ishape(x, y, f):
    return f'<path d="M{x} {y}h60v10h-14v30h14v10h-60v-10h14v-30h-14z" fill="{f}" {S4}/>'
for i, (x, y) in enumerate(((880, 230), (944, 230), (1008, 230), (912, 285), (976, 285))):
    pav += ishape(x, y, Y if i in (1, 3) else '#B5B2A9')
files['building-materials'] = frame(f'''
{shadow(640, 708, 470)}
{bricks}
{bag(500, 430)}{bag(720, 450, rot=4)}{bag(600, 320, rot=-3)}
{bars}
<rect x="660" y="590" width="26" height="62" rx="6" fill="{Y}" {S4} transform="rotate(-6 673 620)"/>
<rect x="940" y="560" width="26" height="62" rx="6" fill="{Y}" {S4} transform="rotate(-6 953 590)"/>
<rect x="860" y="200" width="230" height="150" rx="18" fill="{W}" fill-opacity=".7" stroke="{K}" stroke-width="4" stroke-dasharray="10 8"/>
{pav}
''', blob=(640, 430, 340))

# 10. Art, murals & craft — mural wall, roller, brush, palette
files['art-murals'] = frame(f'''
{shadow(620, 710, 420)}
<rect x="250" y="150" width="620" height="440" rx="12" fill="{W}" {S}/>
<clipPath id="wall"><rect x="256" y="156" width="608" height="428" rx="8"/></clipPath>
<g clip-path="url(#wall)">
  <rect x="250" y="150" width="620" height="440" fill="#FFE9A8"/>
  <circle cx="720" cy="260" r="70" fill="#F27C38"/>
  <path d="M250 470q120-120 240-40t220-30 170 40V600H250z" fill="#2F7D6D"/>
  <path d="M250 520q140-70 280-10t340-10V600H250z" fill="#1F4F46"/>
  <path d="M360 330c40-60 140-60 170-10l70 6-58 26c-20 50-110 60-160 30z" fill="{K}"/>
  <path d="M530 320l70 6-58 26z" fill="{Y}"/><path d="M520 304c30-30 70-20 80 22z" fill="#F27C38"/>
  <circle cx="500" cy="322" r="9" fill="{W}"/><circle cx="502" cy="322" r="4" fill="{K}"/>
  <path d="M380 360c-40 30-80 40-120 30 30-20 60-30 100-44z" fill="{K}"/>
  {''.join(f'<path d="M{x} 600v-{h}" stroke="{Y}" stroke-width="10" stroke-linecap="round"/>' for x, h in ((300, 70), (330, 110), (360, 60)))}
</g>
<rect x="250" y="150" width="620" height="440" rx="12" fill="none" {S}/>
<path d="M870 260c90 0 120 40 120 120" fill="none" {S}/>
<rect x="900" y="170" width="210" height="80" rx="30" fill="{Y}" {S}/>
<path d="M990 380V690" stroke="{K}" stroke-width="16" stroke-linecap="round"/>
<path d="M190 690c-40-20-60-70-20-110 40-40 140-50 190-10 30 24 10 60-30 60-30 0-30 30-10 50 20 20-70 40-130 10z" fill="#F4EBD9" {S}/>
{''.join(f'<circle cx="{x}" cy="{y}" r="15" fill="{c}" {S4}/>' for x, y, c in ((200, 620, '#F27C38'), (250, 596, Y), (305, 596, '#2F7D6D'), (180, 662, K)))}
<g transform="rotate(35 700 650)"><rect x="560" y="636" width="190" height="22" rx="11" fill="{G}" {S4}/><rect x="740" y="630" width="40" height="34" rx="4" fill="{GR}" {S4}/><path d="M780 630h40q20 17 0 34h-40z" fill="{Y}" {S4}/></g>
''', blob=(600, 400, 340))

# 11. Building permission — drawing sheet, approval stamp, pen, folder
files['building-permission'] = frame(f'''
{shadow(640, 708, 430)}
<path d="M300 250h170l30 30h330v420H300z" fill="{Y}" {S}/>
<g transform="rotate(-5 560 420)">
  <rect x="330" y="170" width="440" height="500" rx="10" fill="#EAF3FB" {S}/>
  <path d="M380 560V360L550 250L720 360V560Z" fill="none" stroke="#2E6DA4" stroke-width="5"/>
  <path d="M380 450H720M550 250V560M450 560V490h60v70" fill="none" stroke="#2E6DA4" stroke-width="4"/>
  <rect x="600" y="390" width="70" height="40" fill="none" stroke="#2E6DA4" stroke-width="4"/>
  <path d="M360 620h380M360 600v40M740 600v40" stroke="#2E6DA4" stroke-width="3"/>
</g>
<g transform="rotate(4 820 430)">
  <rect x="620" y="210" width="390" height="460" rx="12" fill="{W}" {S}/>
  <rect x="660" y="250" width="200" height="22" rx="11" fill="{K}"/>
  {''.join(f'<rect x="660" y="{y}" width="{w}" height="12" rx="6" fill="{GR}"/>' for y, w in ((300, 300), (330, 260), (360, 290), (390, 220)))}
  <circle cx="840" cy="540" r="84" fill="none" stroke="{Y}" stroke-width="10"/>
  <circle cx="840" cy="540" r="64" fill="none" stroke="{Y}" stroke-width="5" stroke-dasharray="6 7"/>
  <path d="M808 542l22 22 44-48" fill="none" stroke="{K}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M660 630h120" stroke="{K}" stroke-width="5" stroke-linecap="round"/>
</g>
<g transform="rotate(-40 1000 300)">
  <rect x="930" y="280" width="250" height="40" rx="20" fill="{K}" {S}/>
  <rect x="1060" y="280" width="20" height="40" fill="{Y}"/>
  <path d="M930 280l-60 20 60 20z" fill="{Y}" {S}/>
</g>
''', blob=(640, 420, 340))

SLUGS = {
    'architectural-design': 'architectural-design-and-planning', 'structural-design': 'structural-design-and-analysis',
    'construction-supervision': 'construction-and-site-supervision', 'estimation-boq': 'estimation-boq-and-valuation',
    'land-survey': 'land-survey-total-station', 'soil-testing': 'soil-testing-and-site-investigation',
    'building-materials': 'building-materials-supply', 'art-murals': 'art-murals-and-craft',
    'building-permission': 'building-permission-drawings',
}
# Render each SVG to 1280x800 WebP (+ 640x400 -sm) into public/images/services/<slug>.webp
for k, v in files.items():
    open(f'{OUT}/{SLUGS.get(k, k)}.svg', 'w').write(v)
print(len(files), 'svgs')
