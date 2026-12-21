const commonRegions = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Karnataka",
  "Kerala",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Tripura",
  "Uttar Pradesh",
  "West Bengal",
];

const regions = {
  "1991": [
    ...commonRegions,
    "Dadra and Nagar Haveli",
    "Daman and Diu",
    "Orissa",
    "Pondicherry",
  ].sort(),

  "2001": [
    ...commonRegions,
    "Chhattisgarh",
    "Dadra and Nagar Haveli",
    "Daman and Diu",
    "Jharkhand",
    "Orissa",
    "Pondicherry",
    "Uttaranchal",
  ].sort(),

  "2011": [
    ...commonRegions,
    "Chhattisgarh",
    "Dadra and Nagar Haveli",
    "Daman and Diu",
    "Jharkhand",
    "Odisha",
    "Puducherry",
    "Uttarakhand",
  ].sort(),

  // Provisional geographical list for 2027
  "2027": [
    ...commonRegions,
    "Chhattisgarh",
    "Dadra and Nagar Haveli and Daman and Diu",
    "Jharkhand",
    "Ladakh",
    "Odisha",
    "Puducherry",
    "Telangana",
    "Uttarakhand",
  ].sort(),
};

export default regions;