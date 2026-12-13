"""Generate the three sample policy PDFs for the fictional Himalayan Crest Boutique Hotel.

Dev-only helper. The generated PDFs are committed in `sample_docs/`, so you only need
this if you want to change the wording.

    pip install fpdf2
    python scripts/generate_sample_docs.py
"""

from pathlib import Path

from fpdf import FPDF

OUT = Path(__file__).resolve().parent.parent / "sample_docs"
HOTEL = "Himalayan Crest Boutique Hotel"
ADDRESS = "Lakeside Road, Ward 6, Pokhara, Gandaki Province, Nepal"

# Each document is a list of pages; each page is a list of (heading, [paragraphs]).
DOCS: dict[str, tuple[str, list[list[tuple[str, list[str]]]]]] = {
    "rooms_and_rates.pdf": (
        "Rooms, Rates & Dining Guide (2026-2027 Season)",
        [
            [
                ("Room Types", [
                    "Deluxe Garden Room (24 sq m): one queen bed, rain shower, garden-facing balcony. "
                    "Maximum occupancy 2 adults. 12 rooms available.",
                    "Premier Lake View Room (30 sq m): one king bed or two twin beds, floor-to-ceiling windows "
                    "facing Phewa Lake, bathtub and separate shower. Maximum occupancy 2 adults and 1 child under 12. "
                    "8 rooms available.",
                    "Annapurna Family Suite (52 sq m): one king bedroom plus a separate living room with a sofa bed, "
                    "kitchenette and private terrace with mountain views. Maximum occupancy 4 guests. 3 suites available.",
                    "Crest Heritage Suite (68 sq m): our signature top-floor suite with hand-carved Newari woodwork, "
                    "a wood-burning stove, private rooftop sit-out and butler service. Maximum occupancy 3 guests. "
                    "1 suite available.",
                ]),
                ("Seasonal Rates (per room, per night)", [
                    "Peak Season (1 October - 30 November and 1 March - 30 April): "
                    "Deluxe Garden NPR 13,500 / USD 100. Premier Lake View NPR 18,900 / USD 140. "
                    "Annapurna Family Suite NPR 29,700 / USD 220. Crest Heritage Suite NPR 40,500 / USD 300.",
                    "Shoulder Season (1 December - 28 February and 1 May - 15 June): "
                    "Deluxe Garden NPR 10,800 / USD 80. Premier Lake View NPR 14,850 / USD 110. "
                    "Annapurna Family Suite NPR 24,300 / USD 180. Crest Heritage Suite NPR 33,750 / USD 250.",
                    "Monsoon Season (16 June - 30 September): "
                    "Deluxe Garden NPR 8,100 / USD 60. Premier Lake View NPR 11,475 / USD 85. "
                    "Annapurna Family Suite NPR 18,900 / USD 140. Crest Heritage Suite NPR 27,000 / USD 200.",
                    "All rates include daily breakfast for registered guests and are subject to 10% service charge "
                    "and 13% VAT. USD prices are indicative; foreign guests are billed in USD, Nepali citizens in NPR.",
                ]),
            ],
            [
                ("Extra Bed & Children Policy", [
                    "Extra beds are available in Premier Lake View Rooms and both suites only. Deluxe Garden Rooms "
                    "cannot fit an extra bed.",
                    "An extra rollaway bed costs NPR 2,700 / USD 20 per night and includes breakfast for the extra guest.",
                    "Children under 6 stay free when using existing bedding, and a baby cot is provided free of charge "
                    "on request. Children aged 6 to 11 pay NPR 1,350 / USD 10 per night for breakfast. "
                    "Guests aged 12 and above are charged as adults.",
                    "A maximum of one extra bed is allowed per room.",
                ]),
                ("Breakfast & Dining Hours", [
                    "Breakfast is served at the Rhododendron Terrace from 7:00 AM to 10:30 AM daily. "
                    "During Peak Season breakfast opens early at 6:30 AM for guests leaving on sunrise tours.",
                    "Packed breakfast boxes are available for departures before 6:30 AM if requested at the front desk "
                    "by 8:00 PM the night before.",
                    "Lunch is served from 12:00 PM to 3:00 PM and dinner from 6:30 PM to 10:00 PM. "
                    "In-room dining is available from 7:00 AM to 11:00 PM.",
                    "Vegetarian, vegan, Jain and gluten-free options are available at every meal. Please inform us of "
                    "allergies at check-in.",
                ]),
                ("Long-Stay Offer", [
                    "Stay 5 nights or more and receive 15% off the room rate, plus one complimentary dinner for two. "
                    "The offer cannot be combined with other promotions.",
                ]),
            ],
        ],
    ),
    "policies_and_cancellation.pdf": (
        "Guest Policies, Cancellation & Transfers",
        [
            [
                ("Check-in and Check-out", [
                    "Check-in time is 2:00 PM. Check-out time is 12:00 PM (noon).",
                    "Early check-in from 10:00 AM is free when the room is ready; a guaranteed early check-in "
                    "costs 50% of the nightly room rate. Late check-out until 4:00 PM costs 50% of the nightly "
                    "room rate, subject to availability. Check-out after 4:00 PM is charged as a full night.",
                    "A valid passport (foreign guests) or citizenship card (Nepali guests) is required at check-in. "
                    "Guests must be 18 or older to check in.",
                ]),
                ("48-Hour Cancellation Policy", [
                    "Cancellations made at least 48 hours before 2:00 PM (Nepal Time) on the arrival date receive a "
                    "full refund of any deposit.",
                    "Cancellations made less than 48 hours before arrival, and no-shows, are charged the first night's "
                    "room rate plus taxes. The rest of the deposit is refunded.",
                    "Peak Season bookings of 3 or more rooms are group bookings and require 14 days' notice for a "
                    "full refund.",
                    "Refunds are processed to the original payment method within 7 working days. "
                    "Bank and card fees for international refunds are not refundable.",
                    "Date changes are free of charge if requested at least 48 hours before arrival, subject to "
                    "availability and any seasonal rate difference.",
                ]),
                ("Payment", [
                    "We accept Visa, Mastercard, American Express, cash in NPR or USD, and Fonepay QR payments. "
                    "A 4% surcharge applies to card payments made in USD.",
                ]),
            ],
            [
                ("Pet Policy", [
                    "We are a pet-friendly hotel for dogs and cats weighing up to 15 kg. Pets are allowed in Deluxe "
                    "Garden Rooms only, with a maximum of one pet per room.",
                    "A pet fee of NPR 1,500 / USD 12 per night applies, which covers a bed, bowls and extra cleaning.",
                    "Pets must be on a leash in public areas and are not allowed in the restaurant or on the "
                    "Rhododendron Terrace. Proof of rabies vaccination must be shown at check-in.",
                    "Certified service animals are welcome in all room types free of charge.",
                ]),
                ("Airport Pickup & Transfers", [
                    "Pokhara International Airport (PKR) to hotel, one way: NPR 1,600 / USD 12 per car (up to 3 guests "
                    "with luggage). Pokhara Domestic Airport to hotel: NPR 1,200 / USD 9 per car.",
                    "Tourist Bus Park to hotel: NPR 800 / USD 6 per car.",
                    "Kathmandu Tribhuvan International Airport (KTM) to Pokhara private transfer by SUV "
                    "(approx. 6-7 hours): NPR 24,000 / USD 180 per vehicle, up to 4 guests.",
                    "Transfers must be booked at least 24 hours in advance with flight number and arrival time. "
                    "Drivers wait up to 60 minutes after the scheduled landing time at no extra charge.",
                    "Guests staying 4 nights or more in a suite receive one complimentary PKR airport pickup.",
                ]),
                ("House Rules", [
                    "Quiet hours are 10:00 PM to 7:00 AM. Smoking is not permitted indoors; a designated smoking area is "
                    "located in the rear garden. A cleaning fee of NPR 8,000 / USD 60 applies for smoking in rooms.",
                    "Visitors are welcome in the lobby and restaurant. Overnight visitors must be registered at the "
                    "front desk.",
                ]),
            ],
        ],
    ),
    "local_tours_and_faq.pdf": (
        "Local Tours & Frequently Asked Questions",
        [
            [
                ("Guided Day Trips", [
                    "Sarangkot Sunrise Tour: departs 4:45 AM, returns around 9:00 AM. Includes private car, English-"
                    "speaking guide and tea at the viewpoint. NPR 4,000 / USD 30 per person (minimum 2 guests).",
                    "Phewa Lake Boating & World Peace Pagoda Hike: departs 9:00 AM, approximately 4 hours. "
                    "Includes rowing boat, guide and entry fees. NPR 3,400 / USD 25 per person.",
                    "Australian Camp Day Hike: departs 7:00 AM, returns around 4:00 PM. Easy to moderate hike with "
                    "packed lunch, guide and transport. NPR 6,700 / USD 50 per person.",
                    "Pokhara Caves & Waterfall Tour: Davis Falls, Gupteshwor Mahadev Cave and the Tibetan refugee "
                    "settlement. Departs 10:00 AM, approximately 5 hours. NPR 2,700 / USD 20 per person.",
                    "Paragliding with a certified partner operator: NPR 12,000 / USD 90 per person for a 30-minute "
                    "tandem flight, including pickup from the hotel. Weather dependent.",
                    "Tours can be booked at the front desk until 7:00 PM the day before. Tours cancelled by the hotel "
                    "due to weather are fully refunded. Children under 12 receive 50% off all tours except paragliding "
                    "(minimum age 10).",
                ]),
            ],
            [
                ("Wi-Fi & Connectivity", [
                    "Free high-speed fibre Wi-Fi is available throughout the hotel. Network name: CrestGuest. "
                    "The password is printed on your key card sleeve.",
                    "Typical speeds are 100 Mbps download and 50 Mbps upload in rooms, and up to 200 Mbps in the "
                    "lobby co-working corner. Video calls are fully supported.",
                    "A backup 4G connection keeps Wi-Fi running during power cuts. Local SIM cards (Ncell or NTC) "
                    "can be purchased at the front desk for NPR 500 with a passport copy.",
                ]),
                ("Luggage Storage", [
                    "Free luggage storage is available for guests before check-in and after check-out, and for up to "
                    "14 days while guests are away on a trek. Stays longer than 14 days cost NPR 150 per bag per day.",
                    "Valuables should be stored in the in-room safe; the hotel is not responsible for valuables left "
                    "in stored luggage.",
                ]),
                ("Parking", [
                    "Free on-site parking for 10 cars and unlimited motorbikes, on a first-come, first-served basis. "
                    "The car park is gated and monitored by CCTV 24 hours a day.",
                    "One EV charging point (Type 2) is available for NPR 500 per charge session. "
                    "Large coaches and buses must use the public lot on Lakeside Road, 200 m from the hotel.",
                ]),
                ("Other Frequently Asked Questions", [
                    "Laundry: same-day laundry service if handed in by 10:00 AM; NPR 100 per item.",
                    "Currency exchange: available at the front desk for USD, EUR, GBP and INR at the daily rate.",
                    "Power: Nepal uses 230V with Type C, D and M sockets. Universal adapters can be borrowed free "
                    "of charge.",
                    "Trekking permits: the front desk can arrange ACAP and TIMS permits with 2 passport photos and "
                    "a passport copy; a service fee of NPR 1,000 applies.",
                    "Front desk hours: the front desk is staffed 24 hours a day.",
                ]),
            ],
        ],
    ),
}


class PolicyPDF(FPDF):
    def __init__(self, title: str):
        super().__init__(format="A4")
        self.doc_title = title
        self.set_margins(20, 20, 20)
        self.set_auto_page_break(auto=True, margin=22)

    def header(self):
        self.set_font("Helvetica", "B", 9)
        self.set_text_color(90, 90, 90)
        self.cell(0, 5, HOTEL.upper(), new_x="LMARGIN", new_y="NEXT")
        self.set_font("Helvetica", "", 8)
        self.cell(0, 4, ADDRESS, new_x="LMARGIN", new_y="NEXT")
        self.set_draw_color(210, 210, 210)
        self.line(20, self.get_y() + 2, 190, self.get_y() + 2)
        self.ln(7)

    def footer(self):
        self.set_y(-15)
        self.set_font("Helvetica", "", 8)
        self.set_text_color(130, 130, 130)
        self.cell(0, 5, f"{self.doc_title}  |  Page {self.page_no()}", align="C")


def build(filename: str, title: str, pages: list[list[tuple[str, list[str]]]]) -> None:
    pdf = PolicyPDF(title)
    for i, sections in enumerate(pages):
        pdf.add_page()
        if i == 0:
            pdf.set_font("Helvetica", "B", 17)
            pdf.set_text_color(20, 20, 20)
            pdf.multi_cell(0, 8, title, new_x="LMARGIN", new_y="NEXT")
            pdf.set_font("Helvetica", "", 9)
            pdf.set_text_color(110, 110, 110)
            pdf.cell(0, 6, "Effective 1 October 2026. Official guest information.", new_x="LMARGIN", new_y="NEXT")
            pdf.ln(4)
        for heading, paras in sections:
            pdf.set_font("Helvetica", "B", 12)
            pdf.set_text_color(20, 20, 20)
            pdf.cell(0, 7, heading, new_x="LMARGIN", new_y="NEXT")
            pdf.set_font("Helvetica", "", 10)
            pdf.set_text_color(45, 45, 45)
            for p in paras:
                pdf.multi_cell(0, 5.2, p, new_x="LMARGIN", new_y="NEXT")
                pdf.ln(1.5)
            pdf.ln(3)
    pdf.output(str(OUT / filename))


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (title, pages) in DOCS.items():
        build(name, title, pages)
        print("wrote", OUT / name)
