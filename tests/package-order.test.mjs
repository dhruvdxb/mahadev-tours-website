import test from "node:test";
import assert from "node:assert/strict";
import { defaultOrder, orderPackages, routeRatings, toggleOrder } from "../lib/package-order.ts";
import { emptyFilters, filterPackages } from "../lib/tour-feed.ts";

const packages = [
  { id: 1, title: "Dwarka- Somnath- Madhavpur Beach", duration: "2 Night, 3 Day",
    departures: [{ date: "2027-01-15", time: "09:00", returnDate: "2027-01-17", season: "Winter" },
      { date: "2027-05-01", time: "17:00", returnDate: "2027-05-03", season: "Summer" }],
    price: { startingFrom: 9500 }, tripType: "Group" },
  { id: 2, title: "Ujjain – Omkareshwar – Mamleshwar – Baglamukhi", duration: "11 days, 10 nights",
    departures: [{ date: "2027-01-15", time: "11:00", returnDate: "2027-01-25", season: "Winter" },
      { date: "2027-04-28", time: "20:00", returnDate: "2027-05-08", season: "Summer" }],
    price: { startingFrom: 12500 }, tripType: "Group" },
  { id: 3, title: "Surat", duration: "1 Day",
    departures: [{ date: "2027-01-16", time: "", returnDate: "2027-01-16", season: "Winter" }],
    price: { startingFrom: 800 } },
];
const ratings = routeRatings(packages, [
  { tripName: "Dwarka Somnath", rating: 5 },
  { tripName: "DWARKA / SOMNATH / MADHAVPUR BEACH", rating: 3 },
  { tripName: "Ujjain Omkareshwar Baglamukhi", rating: 5 },
]);
const ids = (field, descending = false, list = packages) =>
  orderPackages(list, {field, descending}, ratings).map(t => t.id);

test("uses real, unambiguous route reviews and omits personal fields", () => {
  assert.deepEqual(ratings, {1: {average:4, count:2}, 2: {average:5, count:1}});
  const routes = [...packages, {id:4, title:"Dwarka - Somnath - Gir"}];
  assert.deepEqual(routeRatings(routes, [
    {tripName:"Dwarka Somnath", rating:4},
    {tripName:"Ujjain", rating:2},
    {tripName:"Dwarka Som", rating:3},
    {tripName:"Somnath Dwarka", rating:3},
    {tripName:"Surat", rating:0},
    {tripName:"Surat", rating:6},
  ]), {});
  assert.deepEqual(routeRatings(routes, [{tripName:"Surat", rating:4, name:"Test"}]),
    {3:{average:4, count:1}});
});

test("all five headers toggle, start with the expected order and leave records intact", () => {
  const original = structuredClone(packages);
  for (const [field, expected] of Object.entries({
    Departure: [1,2,3], Duration:[3,1,2], Arrival:[3,1,2], Fare:[3,1,2],
  })) {
    assert.deepEqual(ids(field), expected);
    assert.deepEqual(ids(field,true), [...expected].reverse());
  }
  assert.deepEqual(ids("Rating"), [1,2,3]);
  assert.deepEqual(ids("Rating",true), [2,1,3]);
  assert.deepEqual(toggleOrder(defaultOrder, "Departure"), {field:"Departure",descending:true});
  const firstRating = toggleOrder(defaultOrder,"Rating");
  assert.equal(firstRating.descending,true);
  assert.equal(toggleOrder(firstRating,"Rating").descending,false);
  assert.equal(toggleOrder(firstRating,"Fare").descending,false);
  assert.deepEqual(packages, original);
});

test("sorts only the eligible dates and keeps each card and its displayed arrival together", () => {
  const filtered = filterPackages(packages, {
    ...emptyFilters, from:"2027-04-01", to:"2027-05-01", season:"Summer", group:true,
  }, "2027-01-15T08:00");
  assert.deepEqual(ids("Departure",false,filtered), [2,1]);
  assert.deepEqual(ids("Arrival",false,filtered), [1,2]);
  assert.deepEqual(ids("Fare",true,filtered), [2,1]);
  assert.deepEqual(ids("Rating",true,filtered), [2,1]);
  assert.equal(filtered[0].departures[0].date, "2027-04-28");
  assert.equal(packages[0].departures.length,2);
});

test("missing values stay last, and equal fares retain their previous chronological order", () => {
  const unknown = {id:4, duration:"Confirm with operator", price:{startingFrom:800}};
  const rows=[...packages, unknown];
  for (const field of ["Arrival","Departure","Duration"]) {
    for (const descending of [true,false]) assert.equal(ids(field,descending,rows).at(-1),4);
  }
  assert.deepEqual(ids("Fare",false,rows),[3,4,1,2]);
  assert.deepEqual(ids("Fare",true,rows),[2,1,3,4]);
});
