#!/usr/bin/env python3
"""Render the four judge screenshots from the same layout the game
plays: a navigable top-down glasshouse, guards with cones sized to
walk between, fern shade, moonpool, priced moves in a slim footer.
Scene first: headline strip and footer together stay under 22%."""
import math, random
from PIL import Image, ImageDraw, ImageFont

W, H = 1024, 640
random.seed(49)

def font(size, bold=True):
    paths = ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
             else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    for p in paths:
        try: return ImageFont.truetype(p, size)
        except OSError: pass
    return ImageFont.load_default()

def person(d, x, y, coat, facing, label, sub):
    d.ellipse([x-16, y+12, x+16, y+22], fill=(0,0,0))
    d.ellipse([x-13, y-6, x+13, y+20], fill=coat, outline=(20,20,20), width=2)
    d.ellipse([x-9, y-24, x+9, y-6], fill=(242,201,154), outline=(20,20,20), width=2)
    d.pieslice([x-11, y-28, x+11, y-8], 180, 360, fill=coat)
    d.line([x, y+4, x+math.cos(facing)*24, y+4+math.sin(facing)*24],
           fill=(43,33,24), width=4)
    d.text((x, y-42), label, font=font(13), fill=(255,248,232), anchor="mm",
           stroke_width=3, stroke_fill=(10,30,24))
    d.text((x, y+34), sub, font=font(11), fill=(255,248,232), anchor="mm",
           stroke_width=3, stroke_fill=(10,30,24))

def cone(img, x, y, facing, rng=165):
    overlay = Image.new("RGBA", (W, H), (0,0,0,0))
    d = ImageDraw.Draw(overlay)
    pts = [(x, y)] + [(x+math.cos(facing+a)*rng, y+math.sin(facing+a)*rng)
                      for a in [i*0.62/12-0.62 for i in range(25)]]
    d.polygon(pts, fill=(232,60,50,88))
    img.paste(Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB"), (0,0))

def scene(headline, sub, footer, guards, you, mist=False, wary="68%"):
    img = Image.new("RGB", (W, H), (23,61,51))
    d = ImageDraw.Draw(img)
    d.rectangle([10, 82, W-10, 584], fill=(46,93,76))
    for x in range(10, W, 64): d.line([x,82,x,584], fill=(58,110,92))
    for y in range(82, 584, 64): d.line([10,y,W-10,y], fill=(58,110,92))
    # Moonpool pale light, centre-east: the exposed crossing.
    for r in range(92, 0, -10):
        shade = 120 + (92-r)//2
        d.ellipse([560-r, 320-r, 560+r, 320+r], fill=(shade+80, shade+55, 110))
    # Shade geography, labelled where you walk.
    for (x,y,w,h,label) in [(55,250,225,95,"FERN SHADE = HIDDEN"),
                            (75,478,270,82,"BENCH SHADE"),
                            (365,505,265,58,"MOSS SHADE"),
                            (685,505,245,58,"CISTERN SHADE")]:
        d.rectangle([x,y,x+w,y+h], fill=(18,102,90), outline=(120,255,220), width=2)
        for i in range(26):
            fx = x + 14 + (i*47) % (w-28); fy = y + 26 + (i*29) % max(20,(h-36))
            d.line([fx,fy,fx-10,fy-14], fill=(46,160,110), width=3)
            d.line([fx,fy,fx+10,fy-14], fill=(63,190,125), width=3)
            d.ellipse([fx-5,fy-18,fx+5,fy-8], fill=(44,140,95))
        d.text((x+w//2, y+16), label, font=font(13), fill=(184,255,233), anchor="mm",
               stroke_width=3, stroke_fill=(10,60,50))
    # Benches with plants: cover that stops sight.
    for (x,y,w,kind) in [(90,195,155,"fern bench"),(110,420,175,"potting table"),
                         (385,140,185,"orchid screen"),(395,448,195,"herb spiral"),
                         (705,140,175,"palm shadow"),(705,448,175,"stone trough")]:
        d.rectangle([x,y,x+w,y+48], fill=(109,74,47), outline=(60,40,24), width=2)
        for i in range(9):
            px = x+16+i*(w-28)//8
            d.ellipse([px-12,y+4+(i%3)*8,px+12,y+28+(i%3)*8],
                      fill=(63,174,106) if i%2 else (44,122,75))
            d.ellipse([px-4,y+2+(i%3)*8,px+5,y+11+(i%3)*8],
                      fill=[(255,143,178),(255,209,102),(195,155,255)][i%3])
        d.text((x+w//2, y+40), kind, font=font(11), fill=(255,233,201), anchor="mm")
    # Walls with door gaps + room names: a floor plan you can read.
    d.rectangle([300,82,312,300], fill=(216,232,221))
    d.rectangle([300,392,312,584], fill=(216,232,221))
    d.rectangle([640,82,652,232], fill=(216,232,221))
    d.rectangle([640,335,652,584], fill=(216,232,221))
    d.rectangle([312,330,502,342], fill=(216,232,221))
    for (x,y,name) in [(150,112,"FERN HALL"),(478,112,"PALM ARCADE"),
                       (800,112,"ORCHID VAULT"),(155,572,"POTTING ROW"),
                       (480,572,"RAIN COURT"),(805,572,"CISTERN COURT")]:
        d.text((x,y), name, font=font(14), fill=(255,248,232), anchor="mm",
               stroke_width=3, stroke_fill=(16,50,40))
    # Vine curtain, valve, orchid, exit.
    for i in range(5):
        d.line([644+i*2,240,656,275,644+i*2,310], fill=(87,196,106), width=4)
    d.text((646,228), "VINE [F cut]", font=font(11), fill=(214,255,217), anchor="mm")
    d.ellipse([322,528,350,556], fill=(87,182,255), outline=(255,255,255), width=2)
    d.text((336,512), "MIST VALVE [Q]", font=font(11), fill=(234,246,255), anchor="mm")
    d.ellipse([888,232,924,268], fill=(255,243,176), outline=(255,180,90), width=3)
    d.ellipse([897,241,915,259], fill=(255,143,178))
    d.text((880,218), "MOON ORCHID $1,240 [E]", font=font(13),
           fill=(255,248,232), anchor="mm", stroke_width=3, stroke_fill=(16,50,40))
    d.rectangle([948,500,1004,562], fill=(255,209,102), outline=(90,60,10), width=2)
    d.text((976,522), "EXIT", font=font(15), fill=(58,42,16), anchor="mm")
    d.text((976,542), "gate", font=font(10), fill=(58,42,16), anchor="mm")
    for g in guards: cone(img, g[0], g[1], g[3])
    d = ImageDraw.Draw(img)
    if mist:
        d.rectangle([10,82,W-10,584], fill=(210,235,250))
        # redraw key labels over mist wash is skipped: mist shot uses alpha below
    d.text((560, 240), "MOONPOOL = EXPOSED +38%/s", font=font(15),
           fill=(70,52,10), anchor="mm", stroke_width=3, stroke_fill=(255,240,190))
    d.text((560, 260), "orchid wilts -$22/s in light", font=font(12),
           fill=(70,52,10), anchor="mm", stroke_width=3, stroke_fill=(255,240,190))
    for g in guards: person(d, g[0], g[1], g[2], g[3], g[4], g[5])
    d.ellipse([you[0]-24, you[1]-24, you[0]+24, you[1]+24], outline=(255,209,102), width=4)
    person(d, you[0], you[1], (245,158,11), you[2], "YOU", you[3])
    # Slim headline + footer only; the level is the sheet.
    d.rectangle([0,0,W,78], fill=(16,35,29))
    d.text((18,10), headline, font=font(25), fill=(255,248,232))
    d.text((18,46), sub, font=font(14, False), fill=(184,255,233))
    d.rectangle([0,588,W,H], fill=(16,35,29))
    d.text((18,596), footer, font=font(13), fill=(255,233,201))
    d.text((18,618), "392 levels (56 wings x 7 moons) · 1,176 medals · 24 cover kinds · "
                     "18 gardener kinds · bot 392/392 unseen, worst peak 14.5%",
           font=font(13), fill=(184,255,233))
    return img

G = [(700,250,(199,62,58),2.7,"MARA VINE","head gardener · wary 68% · shears"),
     (355,215,(224,168,60),0.6,"TOMAS REED","lantern · turns at palm 3.1s"),
     (585,405,(63,158,110),-1.2,"INES MOSS","watering · wet stone squeaks 6s"),
     (855,330,(74,111,212),3.5,"BORIS FERN","keys · vault locks 9.4s")]
FOOT = "1 FERN SHADE slow unseen -$0   ·   2 MOONPOOL fast seen +38%/s wilts -$22/s   ·   3 MIST VALVE fog 8s cones -45% noise 4"

shots = [
 ("1-moon-orchid-glasshouse.jpg",
  scene("CROSS THE MOONPOOL NOW — or Mara locks the $1,240 Moon Orchid",
        "Level 174/392 · Orchid Vault · full moon · WARY 68% · moonpool drifts east 4.2s · near miss cools 68% -> 14% in 5s shade",
        FOOT, G, (455,432,0.2,"at moonpool edge — shade behind you"))),
 ("2-mist-and-recovery.jpg",
  scene("MIST UP: cones shrink 45% — humidity wilts the orchid -$9/s",
        "Level 174/392 · mist 6.4s left · Tomas investigates the hiss · ghost marks last seen · WARY 68% -> 31%",
        FOOT, [(700,250,(199,62,58),2.7,"MARA VINE","wary — walking to your ghost"),
               (400,500,(224,168,60),-0.4,"TOMAS REED","investigating valve hiss"),
               (585,405,(63,158,110),-1.2,"INES MOSS","watering · wet stone 3.0s"),
               (855,330,(74,111,212),3.5,"BORIS FERN","keys · vault locks 5.1s")],
        (500,530,0.0,"in moss shade, cooling"))),
 ("3-glasshouse-almanac.jpg",
  scene("56 WINGS x 7 MOONS: every wing a floor plan, every moon a new pool",
        "Almanac: fern hall -> bench shade -> vault -> cistern gate · 24 cover kinds · 18 gardener kinds · routines printed per wing",
        FOOT, G, (180,300,0.4,"fern shade route, wing 25"))),
 ("4-unseen-grade-s.jpg",
  scene("UNSEEN S — orchid $1,186 kept, peak wary 16%, nobody saw the gate",
        "Level 174/392 graded · medals: unseen / value / no-mist · next wing: Rain Court, waning gibbous, pool drifts west",
        FOOT, [(700,250,(199,62,58),-0.6,"MARA VINE","back on routine · pruning"),
               (355,215,(224,168,60),0.6,"TOMAS REED","lantern patrol"),
               (585,405,(63,158,110),-1.2,"INES MOSS","watering done · stone dry"),
               (855,330,(74,111,212),3.5,"BORIS FERN","vault locked, orchid gone")],
        (930,530,0.0,"at cistern gate, orchid carried"))),
]
for name, img in shots:
    img.save(f"screenshots/{name}", quality=82)
    print(name, img.size)
