import test from "node:test";
import assert from "node:assert/strict";
import { toCatalogue, formatTime, displayTimes } from "../lib/tour-feed.ts";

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
  assert.match(first.departureDates[0],/11 Jan 2027 · 9:30 PM IST/);
});
test("no static fallback for an empty managed feed or expired tour", () => {
  assert.deepEqual(toCatalogue({packages:[],featured:[]},now),{packages:[],featured:[]});
  assert.deepEqual(toCatalogue({packages:[tour],featured:[12]},new Date("2027-01-13T00:00Z")),{packages:[],featured:[]});
});
test("unsupported media paths cannot become service requests",()=>{
  assert.throws(()=>toCatalogue({packages:[{...tour,images:["/api/media/../packages"]}],featured:[]}, now));
});

import { filterPackages, emptyFilters, indiaClock } from "../lib/tour-feed.ts";
const make = (id, days, props = {}) => ({ ...tour, id,
  departures: days.map(date => ({date, time:"", full:false})), ...props });
test("filters match individual departures, retain only matching dates and sort again", () => {
  const { packages } = toCatalogue({ packages: [
    make(1,["2027-05-18","2027-01-13"],{tripType:"Group"}),
    make(2,["2027-01-15","2027-03-14"],{tripType:"Private"}),
    make(3,["2027-01-11"], {season:"Summer"})],featured:[]},now);
  const run = fields => filterPackages(packages, {...emptyFilters,...fields}, indiaClock(now));
  assert.deepEqual(run({}).map(p=>p.id), [3,1,2]);
  assert.deepEqual(run({from:"2027-03-01"}).map(p=>p.id),[2,1]);
  assert.equal(run({season:"Summer"}).length,3);
  assert.deepEqual(run({season:"Winter"}).map(p=>p.id),[1,2]);
  assert.equal(run({from:"2027-05-18",to:"2027-05-18",group:true,season:"Summer",category:"Family",search:"Gujarat"})[0].departureDates.length,1);
  assert.deepEqual(run({from:"2027-01-14",to:"2027-01-12"}),[]);
  assert.deepEqual(run({group:true,category:"Monsoon"}),[]);
  assert.equal(packages[1].departures.length,2);
});
test("IST rollover, sold out dates, timed departures and return overrides",()=>{
  const timed=make(4,[],{ departures:[
    {date:"2027-01-11",time:"10:10",full:false},
    {date:"2027-01-11",time:"10:05",full:false},
    {date:"2027-01-11",time:"10:30",full:true},
    {date:"2027-01-11",time:"",full:false,returnDate:"2027-01-13"}]});
  const {packages}=toCatalogue({packages:[timed],featured:[]},new Date("2027-01-11T04:36Z"));
  assert.equal(packages[0].departures.length,2);
  assert.equal(packages[0].departures[0].returnDate,"2027-01-13");
  assert.equal(packages[0].departures[0].estimated,false);
  assert.deepEqual(filterPackages(packages,emptyFilters,"2027-01-12T00:00"),[]);
});
test("Day 0, leap years and unknown duration",()=>{
  const rows = toCatalogue({packages:[
    make(5,["2028-02-28"],{itinerary:[{day:0},{day:2}]}),
    make(6,["2028-02-29"],{duration:"2 Days"}),
    make(7,["2028-03-01"],{duration:"Ask the operator"})],featured:[]},now).packages;
  assert.deepEqual(rows.map(r=>r.departures[0].returnDate),["2028-03-01","2028-03-01",undefined]);
});

test("AM/PM is for display only, including midnight, noon and optional times", () => {
  assert.deepEqual(["00:00","09:05","12:00","12:30","23:59",""].map(formatTime),
    ["12:00 AM","9:05 AM","12:00 PM","12:30 PM","11:59 PM",""]);
  assert.equal(displayTimes("8:05-19:30"),"8:05 AM-7:30 PM");
  assert.equal(displayTimes("Meet 06:30, leave 18:45. 08:00 AM / 04:00 pm / 2027-01-01T21:00:00Z"),
    "Meet 6:30 AM, leave 6:45 PM. 08:00 AM / 04:00 pm / 2027-01-01T21:00:00Z");
  const departures = ["13:05","00:30","12:00"].map(time => ({date:"2027-01-11",time,full:false}));
  const [result] = toCatalogue({packages:[{...tour,departures,pickup:"Surat 20:15"}],featured:[]},now).packages;
  assert.deepEqual(result.departures.map(d => d.time), ["00:30","12:00","13:05"]);
  assert.deepEqual(result.departureDates.map(s => s.split(" · ")[1]), ["12:30 AM IST","12:00 PM IST","1:05 PM IST"]);
  assert.equal(result.pickup,"Surat 8:15 PM");
});
