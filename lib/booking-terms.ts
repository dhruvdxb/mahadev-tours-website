// The package FAQ and the terms page share the same cancellation terms.
export const cancellationTerms = [
  {
    when: "7 or more days before departure",
    policy: "You are eligible for a full refund of your advance payment.",
  },
  {
    when: "Fewer than 7 days before departure",
    policy: "We may deduct part of your advance to cover arrangements already booked for your trip.",
  },
] as const;
