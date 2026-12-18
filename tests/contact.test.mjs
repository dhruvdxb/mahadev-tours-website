import test from "node:test";
import assert from "node:assert/strict";
import { validateEnquiry, readEnquiry } from "../lib/contact-enquiry.ts";

const sample = {name: " મહાદેવ ટ્રાવેલ્સ ", phone:"+91 98765 43210", message:"Please call me\nabout a tour."};

test("normalizes contact details and accepts only customer fields", () => {
  for (const phone of ["9876543210","0 9876543210","91-9876543210",sample.phone]) {
    assert.deepEqual(validateEnquiry({...sample, phone, id:42, contacted:true}), {
      name:sample.name.trim(), phone:"+919876543210", message:sample.message,
    });
  }
  assert.equal(validateEnquiry({...sample, phone:"+44 20 7123 4567"}).phone, "+442071234567");
});

test("rejects missing, invalid and oversized fields", () => {
  for (const change of [{name:" "},{name:"x".repeat(101)},{name:5},{phone:"0000000000"},
    {phone:"1234"},{phone:"+91 1234 1234"},{phone:"abcdefghij"},{message:" "},{message:"x".repeat(2001)}]) {
    assert.ok(validateEnquiry({...sample, ...change}).error);
  }
});

test("limits request size and rejects malformed bodies", async () => {
  const read = (body,type="application/json") => readEnquiry(new Request("https://example.test/api/contact",{
    method:"POST",headers:{"content-type":type},body,
  }));
  assert.deepEqual(await read(JSON.stringify(sample)),validateEnquiry(sample));
  assert.ok((await read(JSON.stringify(sample),"text/plain")).error);
  assert.ok((await read("{")).error);
  assert.ok((await read(" ".repeat(16385)+JSON.stringify(sample))).error);
});
