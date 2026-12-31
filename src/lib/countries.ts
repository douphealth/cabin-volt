// National rules that go beyond, or read differently from, the ICAO rule (two per person, no recharging on board).
// Each fact is on the page of its source record in the registry; the day it was read is in the evidence record.
export type CountryRule = {
  id: string;
  name: string;
  /** Who the rule binds. */
  applies: string;
  since: string;
  count: string;
  size: string;
  use: string;
  points: string[];
  sources: string[];
  /** Airlines on record here that are based in this place. */
  airlines: string[];
};

export const COUNTRIES: CountryRule[] = [
  {
    id: "china", name: "China", applies: "Domestic flights", since: "28 June 2025", count: "ICAO: 2", size: "3C mark needed", use: "Ask the airline",
    points: [
      "Power banks without a 3C mark, with an unreadable 3C mark, or from a recalled model or batch are not allowed on domestic flights.",
      "The mark must be readable on the power bank itself. A power bank bought outside China may not carry it.",
      "The notice names domestic flights. If you connect inside China after an international flight, that second flight is a domestic one.",
    ],
    sources: ["china_3c"], airlines: [],
  },
  {
    id: "hong-kong", name: "Hong Kong", applies: "Airlines based in Hong Kong", since: "7 April 2025", count: "ICAO: 2", size: "IATA: 100 Wh", use: "Not allowed",
    points: ["No charging of other devices from a power bank and no recharging of the power bank during the flight.", "Power banks may not go in the overhead compartments."],
    sources: ["hongkong_2025"], airlines: ["cathay"],
  },
  {
    id: "india", name: "India", applies: "Flights to, from and within India", since: "No date given", count: "ICAO: 2", size: "IATA: 100 Wh", use: "Ask the airline",
    points: ["One model, the MOBIKINS MK-PB-04, is banned in cabin and checked baggage. Air India, flydubai and EGYPTAIR say so on their own pages and name the aviation authority DGCA. We have not read the DGCA circular itself."],
    sources: ["airindia"], airlines: ["airindia", "indigo"],
  },
  {
    id: "japan", name: "Japan", applies: "Flights under Japanese rules", since: "24 April 2026", count: "2", size: "160 Wh in the national rule, 100 Wh under IATA", use: "Not allowed",
    points: ["Two power banks per person, in carry-on baggage.", "No recharging of a power bank on board, and no charging of other devices from it."],
    sources: ["japan_2026"], airlines: [],
  },
  {
    id: "south-korea", name: "South Korea", applies: "Flights under South Korean rules", since: "20 April 2026", count: "2", size: "160 Wh in the national rule, 100 Wh under IATA", use: "Not allowed",
    points: ["Two power banks per person.", "Neither charging a power bank from the seat outlet nor charging another device from it is allowed during the flight."],
    sources: ["korea_2026"], airlines: ["korean", "airseoul"],
  },
  {
    id: "united-kingdom", name: "United Kingdom", applies: "Passengers and crew on UK operators", since: "27 March 2026", count: "2", size: "100 Wh, page still describes approval up to 160 Wh", use: "Advised against",
    points: ["Carry-on only, each one protected against short circuit.", "Must not be recharged on board. Should not be used to charge other devices on board."],
    sources: ["caa_2026"], airlines: ["ba", "easyjet", "virginatlantic"],
  },
  {
    id: "european-union", name: "European Union", applies: "Advice of the aviation safety agency EASA", since: "No date given", count: "ICAO: 2", size: "IATA: 100 Wh", use: "Advised against",
    points: ["Spare batteries and power banks always in carry-on baggage, never in checked baggage, each one protected.", "They should not be recharged on board, and should not be connected to a device or power it."],
    sources: ["easa"], airlines: ["aegean", "lufthansa", "airfrance", "klm", "iberia", "tap", "finnair", "ryanair", "wizz", "vueling"],
  },
  {
    id: "united-states", name: "United States", applies: "Airport screening (TSA) and FAA guidance", since: "No date given", count: "ICAO: 2", size: "100 Wh, page still describes approval up to 160 Wh", use: "Ask the airline",
    points: ["Carry-on only. Power banks with a lithium-ion battery are prohibited in checked bags.", "If a gate agent checks your carry-on bag, take the power bank out and keep it with you.", "The FAA page does not state a limit of two power banks. Your airline or the ICAO rule may set one, so check the airline's page."],
    sources: ["tsa", "faa"], airlines: ["american", "delta", "jetblue"],
  },
];
