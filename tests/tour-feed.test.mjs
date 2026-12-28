import test from "node:test";
import assert from "node:assert/strict";
import { toCatalogue } from "../lib/tour-feed.ts";

const now = new Date("2027-01-10T18:30:00Z"); // 11 January in Surat
const imageKey = "00000000-0000-4000-8000-000000000000.webp";
const tour = {
  id: 12, title: "Tour & stay", summary: "", duration: "1 Day", location: "Gujarat",
  categories: ["Family", "Weekend Trip"], transport: "Seating Bus", pickup: "Surat",
  notes: "", inclusions: "Breakfast,  Stay\nTea", images: ["/api/media/" + imageKey, "/Images/Saurastra.png"],
  oldPrice: 6500,
  departures: [
    {date:"2027-01-10",time:"",full:false},
    {date:"2027-01-11",time:"21:30",full:false},
    {date:"2027-01-12",time:"",full:true},
  ],
  fares: [{label:"Lower",price:5900},{label:"Upper",price:5400}],
  itinerary: [{day:0,title:"Departure",details:"Overnight bus."}],
};
test("preserves package IDs, tiers, day zero and gallery paths without exposing admin media URLs", () => {
  const result = toCatalogue({packages:[tour],featured:[12,999]}, now);
  const [first] = result.packages;
  assert.equal(first.id,12);
  assert.equal(first.price.startingFrom,5400);
  assert.deepEqual(first.price.fares, tour.fares);
  assert.match(first.price.details,/₹5,900/);
  assert.equal(first.itinerary[0].day,"Day 0");
  assert.deepEqual(first.inclusions,["Breakfast","Stay","Tea"]);
  assert.deepEqual(first.gallery,["/api/tour-images/"+imageKey,"/Images/Saurastra.png"]);
  assert.deepEqual(result.featured,[12]);
  assert.equal(first.departureDates.length,1);
  assert.match(first.departureDates[0],/11 Jan 2027 · 21:30 IST/);
});
test("no static fallback for an empty managed feed or expired tour", () => {
  assert.deepEqual(toCatalogue({packages:[],featured:[]},now),{packages:[],featured:[]});
  assert.deepEqual(toCatalogue({packages:[tour],featured:[12]},new Date("2027-01-13T00:00Z")),{packages:[],featured:[]});
});
test("unsupported media paths cannot become service requests",()=>{
  assert.throws(()=>toCatalogue({packages:[{...tour,images:["/api/media/../packages"]}],featured:[]}, now));
});
