import { cancellationTerms } from "./booking-terms";
export const faqs=[
 {question:"How do I book a tour?",answer:"Choose a package and departure date, then contact us to check availability. Confirm the total fare and advance amount with our team. An enquiry alone does not reserve a seat."},
 {question:"What is included in the package price?",answer:"Each package lists its inclusions and fare details. Confirm meals, accommodation, sightseeing, entry fees and local transport before booking."},
 {question:"How do I choose a seat or berth?",answer:"Seats are allocated in the order advance payments are received. Tell our team your preference; allocation depends on availability."},
 {question:"Where will I be picked up?",answer:"Check the pickup information on your package and confirm the reporting time and exact location with our team."},
 {question:"Can I cancel or change my booking?",answer:cancellationTerms.map(x=>x.when+" — "+x.policy).join(" ")+" Contact our team to confirm any date change, refund amount and applicable deductions."},
 {question:"Can I hire a private vehicle?",answer:"Yes. Contact our team with your route, passenger count and pickup time. Confirm the fare, tolls, parking and driver expenses before booking."},
 {question:"How can I download the itinerary?",answer:"Open your tour package and select Itinerary PDF. Choose your departure date if available."},
 {question:"How can I contact your team?",answer:"Use the Contact page or the WhatsApp and phone links on the website to discuss your travel plans."}
];
