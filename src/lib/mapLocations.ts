import {
  formatEventDate,
  getEventTimelineYear,
} from "@/components/timelineUtils";
import { getEventPath } from "@/lib/eventUrls";
import type { TimelineEvent } from "@/lib/types";

export type MapLocationPrecision =
  | "exact"
  | "city"
  | "region"
  | "country";

export type MapLocation = {
  id: string;
  eventId: string;
  eventTitle: string;
  eventHref: string;
  eventDateLabel: string;
  category: string | null;
  historicalYear: number | null;
  chronology: Pick<TimelineEvent, "event_date" | "historical_year">;
  latitude: number;
  longitude: number;
  placeId: string;
  placeName: string;
  locationRole: string;
  precision: MapLocationPrecision;
};

type MapPlace = {
  name: string;
  latitude: number;
  longitude: number;
  precision: MapLocationPrecision;
  locationRole: string;
};

type MapLocationAssignment = {
  eventId: string;
  placeId: keyof typeof MAP_PLACES;
  locationRole?: string;
};

/**
 * Administrative centroids returned by OpenStreetMap Nominatim on
 * 2026-09-03, except where individually dated below. These locate the named
 * area; they do not assert an exact site.
 */
const MAP_PLACES = {
  // Milwaukee Sanborn (1910), vol. 7, sheet 724. Brewery grounds south
  // of today's W. State Street, east of the former rail spur.
  miller_valley: { name: "Fred Miller Brewing Company, Miller Valley, Milwaukee, Wisconsin, United States", latitude: 43.0419, longitude: -87.9634, precision: "exact", locationRole: "Historic brewery site on the Milwaukee and Watertown Plank Road, now West State Street" },
  // GeoNames 4671654 (cities15000, 2026-12-28). City reference only.
  austin_tx: { name: "Austin, Texas, United States", latitude: 30.26715, longitude: -97.74306, precision: "city", locationRole: "City stated in entry" },
  // GeoNames 4975802 (cities15000, 2026-12-28). City reference only.
  portland_me: { name: "Portland, Maine, United States", latitude: 43.65737, longitude: -70.2589, precision: "city", locationRole: "City stated in entry" },
  // GeoNames 5419384 (cities15000, 2026-12-28). City reference only.
  denver_co: { name: "Denver, Colorado, United States", latitude: 39.73915, longitude: -104.9847, precision: "city", locationRole: "City stated in entry" },
  // GeoNames 3081368 (cities15000, 2026-12-28). City reference only.
  wroclaw_pl: { name: "Wrocław, Poland", latitude: 51.10286, longitude: 17.03006, precision: "city", locationRole: "City stated in entry" },
  // HAER, Rhode Island (1978), pp. 60–61. Sanborn 1921, vol. 4, sheet 51,
  // and RIGIS 1939 and 1951–52 aerials locate the rail-side brewery complex.
  narragansett_cranston: { name: "Former Narragansett Brewery, Cranston, Rhode Island, United States", latitude: 41.8012, longitude: -71.443, precision: "exact", locationRole: "Original brewery site beside the railroad on New Depot Avenue in Arlington, Cranston" },
  // Settlement references. Girsu uses CDLI provenience 88, Sacramento and Istanbul use GeoNames.
  girsu: { name: "Girsu (Tello), Iraq", latitude: 31.5591, longitude: 46.1776, precision: "city", locationRole: "Ancient city identified as the provenance of the brewing tablet" },
  constantinople: { name: "Constantinople (Istanbul), Türkiye", latitude: 41.01384, longitude: 28.94966, precision: "city", locationRole: "City where Justinian issued the Digest in 533" }, // GeoNames 745044
  sacramento: { name: "Sacramento, California, United States", latitude: 38.58157, longitude: -121.4944, precision: "city", locationRole: "Home of Rubicon Brewing Company and its anniversary wheat wine" }, // GeoNames 5389489
  // GeoNames AT, 2026-12-24. Settlement references, not individual brewery buildings.
  mattighofen: { name: "Mattighofen, Austria", latitude: 48.10732, longitude: 13.15081, precision: "city", locationRole: "Town in the Innviertel where the Bavarian duke operated a wheat brewery by 1607" }, // GeoNames 2771814
  salzburg: { name: "Salzburg, Austria", latitude: 47.79941, longitude: 13.04399, precision: "city", locationRole: "City where the brewery now known as Die Weisse was completed in 1901" }, // GeoNames 2766824
  hallein: { name: "Hallein, Austria", latitude: 47.68333, longitude: 13.1, precision: "city", locationRole: "City where Hofbräu Kaltenhausen introduced Edelweiss in 1986" }, // GeoNames 2776951
  // GeoNames CZ place records 3072463 and 3070122, retrieved 2026-12-24. City references only.
  kutna_hora: { name: "Kutná Hora, Czechia", latitude: 49.94839, longitude: 15.26816, precision: "city", locationRole: "City where the municipal brewery at Lorec brewed Kumperské in 1593" },
  nachod: { name: "Náchod, Czechia", latitude: 50.4167, longitude: 16.16289, precision: "city", locationRole: "City where the brewery launched Primátor Weizenbier in 2003" },
  // Hoppy People and Coopération (July 25, 2017, p. 17) place the 2016 launch in Sierre.
  // OSM Nominatim relation 1685375, retrieved 2026-12-24, gives a town reference.
  sierre: { name: "Sierre, Valais, Switzerland", latitude: 46.2922522, longitude: 7.5323195, precision: "city", locationRole: "Town where Brighenti and Bonjour launched Hoppy People in 2016" },
  // Settlement coordinates checked December 22, 2026. GeoNames cities500 except Titting (OpenStreetMap via Mapcarta).
  cham: { name: "Cham, Germany", latitude: 49.22565, longitude: 12.65501, precision: "city", locationRole: "Settlement stated in entry" }, // GeoNames 2940204
  nabburg: { name: "Nabburg, Germany", latitude: 49.45347, longitude: 12.17996, precision: "city", locationRole: "Settlement stated in entry" }, // GeoNames 2867262
  titting: { name: "Titting, Germany", latitude: 48.99625, longitude: 11.21086, precision: "city", locationRole: "Settlement stated in entry" }, // Mapcarta / OpenStreetMap node 240093775
  haag_in_oberbayern: { name: "Haag in Oberbayern, Germany", latitude: 48.16196, longitude: 12.17942, precision: "city", locationRole: "Settlement stated in entry" }, // GeoNames 2913210
  murnau_am_staffelsee: { name: "Murnau am Staffelsee, Germany", latitude: 47.68085, longitude: 11.20125, precision: "city", locationRole: "Settlement stated in entry" }, // GeoNames 2867445
  au_in_der_hallertau: { name: "Au in der Hallertau, Germany", latitude: 48.55838, longitude: 11.74138, precision: "city", locationRole: "Settlement stated in entry" }, // GeoNames 2954088
  // Estate locator, not a reconstruction of the 1924 brewhouse.
  // https://www.farny.de/geschichte/ and https://events.bwcon.de/locations/hofgut-farny/
  hofgut_farny: { name: "Hofgut Farny, Dürren, Kißlegg, Germany", latitude: 47.729941, longitude: 9.880198, precision: "exact", locationRole: "Farny brewery estate" },
  // City coordinates from https://www.geonames.org/3054643/budapest.html (December 21, 2026).
  budapest: { name: "Budapest, Hungary", latitude: 47.49835, longitude: 19.04045, precision: "city", locationRole: "City where Mad Scientist brewed its first batch in its own brewery" },
  // GeoNames populated places, checked 2026-12-20. City references only.
  ribe: { name: "Ribe, Denmark", latitude: 55.33051, longitude: 8.76966, precision: "city", locationRole: "Town or city stated in entry" }, // GeoNames 2614813
  hornbaek: { name: "Hornbæk, Denmark", latitude: 56.09027, longitude: 12.45693, precision: "city", locationRole: "Town or city stated in entry" }, // GeoNames 2619807
  feldafing: { name: "Feldafing, Bavaria, Germany", latitude: 47.94602, longitude: 11.29326, precision: "city", locationRole: "Town or city stated in entry" }, // GeoNames 2927464
  cape_town: { name: "Cape Town, South Africa", latitude: -33.92584, longitude: 18.42322, precision: "city", locationRole: "Town or city stated in entry" }, // GeoNames 3369157
  // Town coordinates from https://mapcarta.com/17728596 (December 19, 2026).
  molndal: { name: "Mölndal, Sweden", latitude: 57.6565, longitude: 12.0153, precision: "city", locationRole: "Town where Dugges brewed its first batch of Avenyn Ale" },
  // Town coordinates from https://mapcarta.com/17586540 (December 18, 2026).
  herlev: { name: "Herlev, Denmark", latitude: 55.72482, longitude: 12.43772, precision: "city", locationRole: "Town of Alefarm Brewing’s registered office at incorporation" },
  // City coordinates from https://www.geonames.org/2945024/braunschweig.html (December 18, 2026).
  braunschweig: { name: "Braunschweig, Germany", latitude: 52.26594, longitude: 10.52673, precision: "city", locationRole: "City whose records contain the earliest known mention of Mumme" },
  // Locality reference from https://mapcarta.com/de/18040140 (December 18, 2026).
  riedenburg: { name: "Riedenburg, Bavaria, Germany", latitude: 48.96228, longitude: 11.6836, precision: "city", locationRole: "Town of Riedenburger Brauhaus" },
  // Regional reference from https://mapcarta.com/Cornwall (December 18, 2026).
  cornwall: { name: "Cornwall, England", latitude: 50.4167, longitude: -4.75, precision: "region", locationRole: "Region where Verdant began brewing" },
  // Locality coordinates from https://en.wikipedia.org/wiki/Lembeek (December 18, 2026).
  lembeek: { name: "Lembeek, Belgium", latitude: 50.717, longitude: 4.217, precision: "city", locationRole: "Village where Boon brewed its first lambic" },
  // Locality coordinates from https://en.wikipedia.org/wiki/Grimstad_(town) (December 18, 2026).
  grimstad: { name: "Grimstad, Norway", latitude: 58.3405, longitude: 8.5934, precision: "city", locationRole: "Town where Nøgne Ø started in a garage" },
  // Locality coordinates from https://en.wikipedia.org/wiki/Breda (December 18, 2026).
  breda: { name: "Breda, Netherlands", latitude: 51.58889, longitude: 4.77583, precision: "city", locationRole: "City where Frontaal began at STEK" },
  // Locality coordinates from https://en.wikipedia.org/wiki/Vaumort (December 18, 2026).
  vaumort: { name: "Vaumort, France", latitude: 48.1553, longitude: 3.44, precision: "city", locationRole: "Village of the brewery at the time of its name change" },
  // Locality coordinates from https://en.wikipedia.org/wiki/Groede (December 18, 2026).
  groede: { name: "Groede, Netherlands", latitude: 51.37889, longitude: 3.50694, precision: "city", locationRole: "Home village of the brewery behind the award-winning beer" },
  // OpenStreetMap node 1599870196 via https://mapcarta.com/17995286 (December 17, 2026).
  sulzbach_an_der_murr: { name: "Sulzbach an der Murr, Germany", latitude: 49.00421, longitude: 9.49992, precision: "city", locationRole: "Town where Daniel Singh leased brewing equipment for SinghBräu" },
  // OpenStreetMap node 26032499 via https://mapcarta.com/fr/17920504 (December 17, 2026).
  saint_gilles_brussels: { name: "Saint-Gilles, Brussels, Belgium", latitude: 50.825, longitude: 4.3455, precision: "city", locationRole: "Brussels municipality where Fugu held the Fugushima launch party" },
  // OpenStreetMap node 26692062 via https://mapcarta.com/Angoul%C3%AAme (December 17, 2026).
  angouleme: { name: "Angoulême, France", latitude: 45.6485, longitude: 0.1562, precision: "city", locationRole: "City where La Débauche began brewing on Boulevard Besson Bey" },
  // City reference from https://en.wikipedia.org/wiki/Kyiv (December 15, 2026).
  kyiv: { name: "Kyiv, Ukraine", latitude: 50.45, longitude: 30.52333, precision: "city", locationRole: "City where Mykhailo Platonov founded Volta Brewery" },
  // City reference from https://en.wikipedia.org/wiki/Groningen (December 14, 2026).
  groningen: { name: "Groningen, Netherlands", latitude: 53.21889, longitude: 6.5675, precision: "city", locationRole: "City of Folkingebrew’s first public beer presentation" },
  // City reference from https://en.wikipedia.org/wiki/Rio_de_Janeiro (December 14, 2026).
  rio_de_janeiro: { name: "Rio de Janeiro, Brazil", latitude: -22.91111, longitude: -43.20556, precision: "city", locationRole: "City where Cervejaria Octopus launched its brand" },
  // City reference from https://en.wikipedia.org/wiki/Purcellville,_Virginia (December 14, 2026).
  purcellville: { name: "Purcellville, Virginia, United States", latitude: 39.13444, longitude: -77.71111, precision: "city", locationRole: "Town where Adroit Theory opened its brewery and tasting room" },
  // City reference from https://en.wikipedia.org/wiki/Dania_Beach,_Florida (December 14, 2026).
  dania_beach: { name: "Dania Beach, Florida, United States", latitude: 26.05778, longitude: -80.1375, precision: "city", locationRole: "City where 3 Sons opened its brewery and tasting room" },
  // City reference from https://en.wikipedia.org/wiki/Caxias_do_Sul (December 14, 2026).
  caxias_do_sul: { name: "Caxias do Sul, Brazil", latitude: -29.16778, longitude: -51.17889, precision: "city", locationRole: "City where Salvador Brewing opened its first brewpub" },
  // City coordinates from https://en.wikipedia.org/wiki/Lisbon (December 22, 2026).
  lisbon: { name: "Lisbon, Portugal", latitude: 38.72528, longitude: -9.15, precision: "city", locationRole: "City of the brewery" },
  // City coordinates from https://en.wikipedia.org/wiki/Set%C3%BAbal (December 14, 2026).
  setubal: { name: "Setúbal, Portugal", latitude: 38.524306, longitude: -8.892611, precision: "city", locationRole: "City where Ophiussa Brewing Company launched" },
  // Town coordinates from https://en.wikipedia.org/wiki/Zevenbergen (December 14, 2026).
  zevenbergen: { name: "Zevenbergen, Netherlands", latitude: 51.64528, longitude: 4.59972, precision: "city", locationRole: "Town where Brouwerij Halve Tamme was founded" },
  // Bradford city coordinates from https://en.wikipedia.org/wiki/Bradford (December 13, 2026).
  bradford: { name: "Bradford, England", latitude: 53.79444, longitude: -1.75194, precision: "city", locationRole: "City where Northern Monk held its launch at The Sparrow" },
  // Approved follow-up: sql/christmas-winter-beers-2026-12-12/proposal.json.
  // Historical sources establish the cities. Wikipedia coordinate references
  // inspected December 12, 2026 locate cities, not exact brewery buildings.
  zurich: { name: "Zurich, Switzerland", latitude: 47.37444, longitude: 8.54111, precision: "city", locationRole: "City of the original Samichlaus brewing milestone" },
  boston: { name: "Boston, Massachusetts, United States", latitude: 42.36028, longitude: -71.05778, precision: "city", locationRole: "City of Harpoon Winter Warmer’s introduction" },
  cleveland: { name: "Cleveland, Ohio, United States", latitude: 41.4992, longitude: -81.6947, precision: "city", locationRole: "City of Great Lakes Christmas Ale’s introduction" },
  // Christmas and winter beer proposal: sql/christmas-winter-beers-2026-12-11/proposal.json.
  // Historical sources establish the cities; Wikipedia coordinate references,
  // inspected December 11, 2026, locate the cities rather than brewery buildings.
  charleroi: { name: "Charleroi, Belgium", latitude: 50.40806, longitude: 4.4475, precision: "city", locationRole: "City of the documented Christmas beer advertisement" },
  ludwigshafen: { name: "Ludwigshafen am Rhein, Germany", latitude: 49.48111, longitude: 8.43528, precision: "city", locationRole: "Brewing city named in the Weihnachtsbock advertisement" },
  // Elisa Raus: sql/elisa-raus/elisa-raus-research.json. Doemens and a
  // finalist's account locate the 2019 world championship in Rimini.
  // OSM Nominatim city relation 42791, retrieved 2026-12-10, supplies a
  // locality reference rather than an exact Grand Hotel building position.
  rimini: { name: "Rimini, Italy", latitude: 44.0593886, longitude: 12.5684371, precision: "city", locationRole: "Host city of the 2019 World Championship of Beer Sommeliers" },
  // Het Anker: sql/gouden-carolus/gouden-carolus-research.json. The brewery
  // history and product sources locate the 1872 and 2002 milestones in Mechelen.
  // OSM Nominatim relation 412864, retrieved 2026-12-09, supplies a city
  // reference rather than an exact historic brewery-building position.
  mechelen: { name: "Mechelen, Belgium", latitude: 51.0281381, longitude: 4.4803453, precision: "city", locationRole: "City of the documented Het Anker brewing milestone" },
  // Lichtenhainer proposal: sql/lichtenhainer-history/lichtenhainer-research.json.
  // The sources locate the drinking culture in Jena, the 1983/1997 brewing
  // milestones in Wöllnitz, and the April 2022 presentation in Lichtenhain.
  // OSM Nominatim administrative relations 62693, 3371320, and 3556555,
  // retrieved 2026-12-08, provide locality references, not exact event sites.
  jena: { name: "Jena, Germany", latitude: 50.9281717, longitude: 11.5879359, precision: "city", locationRole: "Documented locality of the Lichtenhainer-history milestone" },
  woellnitz_jena: { name: "Wöllnitz, Jena, Germany", latitude: 50.9046518, longitude: 11.5937697, precision: "city", locationRole: "Documented locality of the Lichtenhainer-history milestone" },
  lichtenhain_jena: { name: "Lichtenhain, Jena, Germany", latitude: 50.9141637, longitude: 11.5482692, precision: "city", locationRole: "Documented locality of the Lichtenhainer-history milestone" },
  // Southampton Historic Environment Record MSH1901, via Historic England (December 22, 2026).
  southampton_wool_house: { name: "Wool House, Southampton, England", latitude: 50.897553, longitude: -1.406098, precision: "exact", locationRole: "Site where Dancing Man Brewery opened its brewpub in 2015" },
  // Gravensteen occupation: sql/gravensteen-occupation/gravensteen-research.json.
  // Huis van Alijn and UGentMemorie identify the occupied castle. Visit Gent
  // confirms Sint-Veerleplein 11; OSM Nominatim way 493778720, retrieved
  // 2026-12-08, supplies a reference point within that castle's footprint.
  gravensteen: { name: "Gravensteen (Castle of the Counts), Ghent, Belgium", latitude: 51.0571809, longitude: 3.7207652, precision: "exact", locationRole: "Castle occupied by Ghent students on November 16, 1949" },
  // Women beer sommelier champions: sql/women-beer-sommelier-champions/women-beer-sommelier-research.json.
  // Doemens and independent local reporting locate the 2024 championship in
  // Gräfelfing. OSM Nominatim relation 2168243, retrieved 2026-12-07,
  // supplies a municipality reference rather than an exact Doemens-building pin.
  graefelfing: { name: "Gräfelfing, Germany", latitude: 48.1212042, longitude: 11.4299784, precision: "city", locationRole: "Host municipality of the German Beer Sommelier Championship at Doemens; locality reference" },
  // Scottish Ale coverage: sql/scottish-ale-coverage/scottish-ales-research.json.
  // The head brewer's 1984 letter and brewery history locate Greenmantle's
  // production in Broughton; the 2012 Best interview identifies Dunbar.
  // OSM Nominatim settlement nodes 30271671 and 29541385, retrieved 2026-12-07,
  // supply village/town references rather than exact brewery or launch sites.
  broughton_scottish_borders: { name: "Broughton, Scottish Borders, Scotland", latitude: 55.6117846, longitude: -3.4097785, precision: "city", locationRole: "Village where Broughton Brewery began brewing Greenmantle; locality reference" },
  dunbar: { name: "Dunbar, East Lothian, Scotland", latitude: 56.0021385, longitude: -2.5158237, precision: "city", locationRole: "Brewing town of Belhaven Best at its 1991 launch; town reference, not a launch-pub pin" },
  // Seoul Brewery: sql/seoul-brewery/seoul-brewery-research.json. The 2018
  // first beer release is documented at the Hapjeong brewery in Seoul.
  // OSM Nominatim administrative relation 2297418, retrieved 2026-12-07,
  // supplies a city reference rather than an exact brewery-building pin.
  seoul: { name: "Seoul, South Korea", latitude: 37.5666791, longitude: 126.9782914, precision: "city", locationRole: "City of Seoul Brewery’s first beer release at its Hapjeong brewery; city reference" },
  // Blackout Brewing: sql/blackout-brewing/blackout-research.json. Contemporary
  // launch reports locate the April 5, 2019 event in Cluj-Napoca. OSM Nominatim
  // administrative relation 3277038, retrieved 2026-12-06, supplies a city
  // reference, not an exact launch-venue or brewery-building position.
  cluj_napoca: { name: "Cluj-Napoca, Romania", latitude: 46.7693790, longitude: 23.5899542, precision: "city", locationRole: "City hosting Blackout Brewing’s public own-range launch at Planetarium; city reference" },
  // Seven Island / Revenant: sql/seven-island-revenant/brewery-entries-research.json.
  // Contemporary reports locate Seven Island's 2017 home on Corfu and the
  // brewing of Revenant's debut beer in Lappeenranta. OSM Nominatim references
  // retrieved 2026-12-05: island relation 966358 and city relation 2273016.
  // These locate the island/city, not brewery buildings or release venues.
  corfu_island: { name: "Corfu (Kerkyra), Greece", latitude: 39.5913370, longitude: 19.8596189, precision: "region", locationRole: "Island home of Seven Island at its commercial debut; regional reference, not a production-site pin" },
  lappeenranta: { name: "Lappeenranta, Finland", latitude: 61.0583417, longitude: 28.1862293, precision: "city", locationRole: "City where Revenant's debut beer Dawn was brewed; city reference, not a launch-venue pin" },
  // DosKiwis: sql/doskiwis-brewing/doskiwis-research.json. The brewery history
  // and independent reports locate the February 2019 opening in Rupià.
  // OSM Nominatim administrative relation 344927, retrieved 2026-12-03,
  // supplies a municipality reference, not an exact brewery position.
  rupia: { name: "Rupià, Catalonia, Spain", latitude: 42.0153691, longitude: 3.0092668, precision: "city", locationRole: "Municipality where DosKiwis opened its brewery and taproom; locality reference" },
  // All My Friends / Escafandrista: sql/all-my-friends-escafandrista/brewery-entries-research.json.
  // The Wellington Times locates the May 2022 opening in Bloomfield; Catalisi's
  // December 2020 report establishes São Paulo state for Escafandrista. OSM
  // Nominatim references retrieved 2026-12-02: village node 284006125 and state
  // relation 298204. These are locality/region references, not brewery pins.
  bloomfield_ontario: { name: "Bloomfield, Ontario, Canada", latitude: 43.9863908, longitude: -77.2300533, precision: "city", locationRole: "Village where All My Friends Beer Co. opened; locality reference" },
  sao_paulo_state: { name: "São Paulo state, Brazil", latitude: -22.0702705, longitude: -48.4333875, precision: "region", locationRole: "State of Escafandrista’s documented activity in 2020; regional reference" },
  // 120 Minute IPA: audits/editorial-research/quad-ipa-120-minute/quad-ipa-120-minute-research.json. The historical
  // sources establish Delaware; the original brewing/launch site is unresolved.
  // OSM Nominatim state relation 162110, retrieved 2026-12-01, is a regional
  // reference, not a brewery position or a claim about a specific launch city.
  delaware: { name: "Delaware, United States", latitude: 38.6920451, longitude: -75.4013315, precision: "region", locationRole: "State of Dogfish Head’s 2003 introduction of 120 Minute IPA; regional reference" },
  // Eisbock history proposal: audits/editorial-research/eisbock-history/eisbock-history-draft.json and research.json.
  // The Niagara Falls Public Library's historical brewery image and the 2011
  // dapd interview establish the brewing cities. OSM Nominatim administrative
  // relations 2388057 and 1015096, retrieved 2026-11-27, provide city references,
  // not exact historical brewery positions or the nearby Niagara waterfalls.
  niagara_falls_ontario: { name: "Niagara Falls, Ontario, Canada", latitude: 43.1065603, longitude: -79.0639039, precision: "city", locationRole: "City of the documented Niagara Falls Brewing Company milestone" },
  gunzenhausen: { name: "Gunzenhausen, Germany", latitude: 49.1161362, longitude: 10.7406852, precision: "city", locationRole: "Municipality containing Schorschbräu's Oberasbach brewing location" },
  // Bögli Bräu proposal: audits/editorial-research/bogli-brau/bogli-brau-research.json. The brewery directories
  // locate the founding-year record in Neukirch (Egnach), Thurgau. OSM
  // Nominatim village node 260276855, retrieved 2026-11-24, provides a locality
  // reference, not an exact historical home or brewery-building position.
  neukirch_egnach: { name: "Neukirch (Egnach), Thurgau, Switzerland", latitude: 47.5286538, longitude: 9.3699757, precision: "city", locationRole: "Documented village of Bögli Bräu; locality reference" },
  // Australian Sparkling Ale entries: audits/editorial-research/australian-sparkling-ale/australian-sparkling-ale-research.json.
  // Historical sources locate the milestones in Norwood and Regency Park,
  // both within Adelaide. OSM Nominatim city relation 11381689, retrieved
  // 2026-11-17, represents metropolitan Adelaide, not Adelaide City Council
  // or an exact historical home, brewery building, or modern headquarters.
  adelaide: { name: "Adelaide, South Australia, Australia", latitude: -34.9281805, longitude: 138.5999312, precision: "city", locationRole: "City of the documented Coopers brewing milestone" },
  // Belgian Beer World entries: audits/editorial-research/belgian-beer-world/belgian-beer-world-entry-proposals.json.
  // OSM Nominatim administrative references retrieved 2026-11-16:
  // Tournai 2162970, Poperinge 1561101, Aachen 62564, Magdeburg 62481.
  // The municipal building survey locates the Brewers' House at Grand-Place 10.
  tournai: { name: "Tournai, Belgium", latitude: 50.6056458, longitude: 3.3878179, precision: "city", locationRole: "City of Meura's manufacturing business at the commercial introduction" },
  poperinge: { name: "Poperinge, Belgium", latitude: 50.8556646, longitude: 2.7264961, precision: "city", locationRole: "Place whose hop-drying installation Scot described" },
  aachen: { name: "Aachen, Germany", latitude: 50.7763510, longitude: 6.0838620, precision: "city", locationRole: "City of the reform council" },
  magdeburg: { name: "Magdeburg, Germany", latitude: 52.1314783, longitude: 11.6400789, precision: "city", locationRole: "City whose brewers' yeast-supply rights were recorded" },
  brussels_brewers_house: { name: "Brewers' House, Grand-Place 10, Brussels, Belgium", latitude: 50.84627, longitude: 4.35255, precision: "exact", locationRole: "Site of the reconstructed brewers' guildhall" },
  // Sahti recognition: audits/editorial-research/sahti-international-recognition/sahti-international-recognition-research.json.
  // Kraft Roku's 2023 schedule and results place the final gala in Kraków.
  // OSM Nominatim administrative relation 2768921, retrieved 2026-11-11.
  // Municipal area reference, not an exact gala venue or brewery location.
  krakow: { name: "Kraków, Poland", latitude: 50.0469432, longitude: 19.9971534, precision: "city", locationRole: "City hosting the Kraft Roku 2023 final gala" },
  // Historical notes proposal: audits/editorial-research/historical-notes-coverage/historical-notes-coverage-research.json.
  // The medieval ordinances locate the Nuremberg milestone; CAMRA locates
  // Penrhos Court in Lyonshall. OSM Nominatim locality references retrieved
  // 2026-11-10: relations 62780 and 6192934. These locate the city/parish,
  // not an exact medieval cellar or historical brewery building.
  nuremberg: { name: "Nuremberg (Nürnberg), Germany", latitude: 49.4538720, longitude: 11.0772980, precision: "city", locationRole: "City whose medieval brewing ordinances distinguished cold beer from warm beer" },
  lyonshall: { name: "Lyonshall, Herefordshire, England", latitude: 52.1999644, longitude: -2.9796914, precision: "city", locationRole: "Parish containing Penrhos Court, where the porter was brewed; locality reference" },
  // British Brown Ale proposal: audits/editorial-research/british-brown-ale/british-brown-ale-research.json.
  // Historical sources establish the settlements and distinct location roles.
  // OSM Nominatim locality references retrieved 2026-11-10: relation 142282;
  // nodes 20959520, 20913294, 33079336, 29343409; relation 4826426.
  // York, Sunderland and Stockport use settlement nodes, not wider districts.
  // These mark localities, not exact historical brewery or pub buildings.
  newcastle_upon_tyne: { name: "Newcastle upon Tyne, England", latitude: 54.9738474, longitude: -1.6131572, precision: "city", locationRole: "Settlement of the documented British Brown Ale milestone" },
  sunderland: { name: "Sunderland, England", latitude: 54.9058512, longitude: -1.3828727, precision: "city", locationRole: "Settlement of the documented British Brown Ale milestone" },
  york: { name: "York, England", latitude: 53.9590555, longitude: -1.0815361, precision: "city", locationRole: "Settlement of the documented British Brown Ale milestone" },
  stockport: { name: "Stockport, England", latitude: 53.407901, longitude: -2.160243, precision: "city", locationRole: "Settlement of the documented British Brown Ale milestone" },
  houghton_le_spring: { name: "Houghton-le-Spring, England", latitude: 54.8406536, longitude: -1.4699279, precision: "city", locationRole: "Settlement of the documented British Brown Ale milestone" },
  // Schönram village, OpenStreetMap node 278081161 via https://mapcarta.com/18018660.
  schoenram: { name: "Schönram, Bavaria, Germany", latitude: 47.88578, longitude: 12.85059, precision: "city", locationRole: "Village where Jakob Köllerer acquired the brewery and tavern" },
  tadcaster: { name: "Tadcaster, England", latitude: 53.8852975, longitude: -1.2595975, precision: "city", locationRole: "Settlement of the documented British Brown Ale milestone" },
  // Three-style history proposal: audits/editorial-research/munich-dunkel-irish-red-sahti/munich-dunkel-irish-red-sahti-research.json.
  // The entry sources establish brewery towns, test markets, and Turku's
  // dissertation examination. OpenStreetMap Nominatim locality references,
  // retrieved 2026-11-10: relations 539953, 5361973, 129814, 113141,
  // 112224, 112336, 14587154, and 399906, respectively. Full lookup URLs
  // and source records are in the matching implementation JSON. These mark
  // settlements, not reconstructed historical brewery or university buildings.
  aying: { name: "Aying, Bavaria, Germany", latitude: 47.9699535, longitude: 11.7787690, precision: "city", locationRole: "Village of the documented Ayinger brewing milestone" },
  kilkenny: { name: "Kilkenny, Ireland", latitude: 52.6506255, longitude: -7.2514438, precision: "city", locationRole: "Brewing city of the documented Smithwick's milestone" },
  wichita: { name: "Wichita, Kansas, United States", latitude: 37.6922361, longitude: -97.3375448, precision: "city", locationRole: "Documented May 1981 test market for George Killian's Irish Red" },
  colorado_springs: { name: "Colorado Springs, Colorado, United States", latitude: 38.8339578, longitude: -104.8253480, precision: "city", locationRole: "Documented May 1981 test market for George Killian's Irish Red" },
  santa_barbara: { name: "Santa Barbara, California, United States", latitude: 34.4221319, longitude: -119.7026670, precision: "city", locationRole: "Documented May 1981 test market for George Killian's Irish Red" },
  monterey: { name: "Monterey, California, United States", latitude: 36.6002560, longitude: -121.8946388, precision: "city", locationRole: "Documented May 1981 test market for George Killian's Irish Red" },
  carlow: { name: "Carlow, Ireland", latitude: 52.8408344, longitude: -6.9261131, precision: "city", locationRole: "Town of Carlow Brewing Company's original Goods Store brewery" },
  turku: { name: "Turku (Åbo), Finland", latitude: 60.4515932, longitude: 22.2669991, precision: "city", locationRole: "University city of the 1780 brewing dissertation" },
  // Cosmic Day: audits/editorial-research/les-intenables-cosmic-day/les-intenables-cosmic-day-entry.json. Quaff's 2022 review
  // and the brewery history establish Rosheim as the organizing brewery's base.
  // French government municipality centre, retrieved 2026-11-10:
  // https://geo.api.gouv.fr/communes/67411?fields=nom,centre
  // Municipality reference only; partner bars hosted the multi-venue release.
  rosheim: { name: "Rosheim, France", latitude: 48.4873, longitude: 7.4167, precision: "city", locationRole: "Municipality of the brewery organizing the multi-venue Cosmic Day release" },
  // Style additions: audits/editorial-research/style-gap-extension/style-gap-extension-review.txt and implementation.json.
  paso_robles: { name: "Paso Robles, California, United States", latitude: 35.6262618, longitude: -120.6901319, precision: "city", locationRole: "Settlement of the documented beer-history milestone" },
  berkel_enschot: { name: "Berkel-Enschot, Netherlands", latitude: 51.5854521, longitude: 5.1422542, precision: "city", locationRole: "Settlement of the documented beer-history milestone" },
  forchheim: { name: "Forchheim, Germany", latitude: 49.7122951, longitude: 11.0664285, precision: "city", locationRole: "Settlement of the documented beer-history milestone" },
  schierling: { name: "Schierling, Germany", latitude: 48.8374635, longitude: 12.1379497, precision: "city", locationRole: "Settlement of the documented beer-history milestone" },
  arnhem: { name: "Arnhem, Netherlands", latitude: 51.984257, longitude: 5.9108573, precision: "city", locationRole: "Settlement of the documented beer-history milestone" },
  bend: { name: "Bend, Oregon, United States", latitude: 44.0581728, longitude: -121.3153096, precision: "city", locationRole: "Settlement of the documented beer-history milestone" },
  santa_rosa: { name: "Santa Rosa, California, United States", latitude: 38.4404925, longitude: -122.7141049, precision: "city", locationRole: "Settlement of the documented beer-history milestone" },
  // Christmas-calendar breweries: audits/editorial-research/xmas-breweries/xmas-breweries-entries.json and
  // audits/editorial-research/xmas-breweries/xmas-breweries-implementation.json. Producer histories and owner
  // interviews establish the named settlements. OpenStreetMap Nominatim
  // municipal/village reference points retrieved 2026-11-04; lookup URLs
  // and OSM IDs are recorded in the implementation file. These are area
  // references, not reconstructed historical brewery premises.
  tartu: { name: "Tartu, Estonia", latitude: 58.3779528, longitude: 26.7290023, precision: "city", locationRole: "Settlement or municipality of the documented brewing milestone" },
  oss: { name: "Oss, Netherlands", latitude: 51.7696387, longitude: 5.5253912, precision: "city", locationRole: "Settlement or municipality of the documented brewing milestone" },
  huizingen: { name: "Huizingen, Belgium", latitude: 50.7481095, longitude: 4.276727, precision: "city", locationRole: "Settlement or municipality of the documented brewing milestone" },
  anzegem: { name: "Anzegem, Belgium", latitude: 50.8325437, longitude: 3.478405, precision: "city", locationRole: "Settlement or municipality of the documented brewing milestone" },
  melle_belgium: { name: "Melle, Belgium", latitude: 51.00303, longitude: 3.7988833, precision: "city", locationRole: "Settlement or municipality of the documented brewing milestone" },
  reckendorf: { name: "Reckendorf, Germany", latitude: 50.0196966, longitude: 10.8280457, precision: "city", locationRole: "Settlement or municipality of the documented brewing milestone" },
  merkendorf_memmelsdorf: { name: "Merkendorf (Memmelsdorf), Germany", latitude: 49.9593688, longitude: 10.9560008, precision: "city", locationRole: "Settlement or municipality of the documented brewing milestone" },
  burgkunstadt: { name: "Burgkunstadt, Germany", latitude: 50.1428821, longitude: 11.2515508, precision: "city", locationRole: "Settlement or municipality of the documented brewing milestone" },
  huppendorf: { name: "Huppendorf (Königsfeld), Germany", latitude: 49.9334389, longitude: 11.1496685, precision: "city", locationRole: "Settlement or municipality of the documented brewing milestone" },
  botany_sydney: { name: "Botany, Sydney, Australia", latitude: -33.947829, longitude: 151.1990644, precision: "city", locationRole: "Settlement or municipality of the documented brewing milestone" },
  morris_plains: { name: "Morris Plains, New Jersey, USA", latitude: 40.8221007, longitude: -74.4811234, precision: "city", locationRole: "Settlement or municipality of the documented brewing milestone" },
  uberlandia: { name: "Uberlândia, Minas Gerais, Brazil", latitude: -18.9188041, longitude: -48.2767837, precision: "city", locationRole: "Settlement or municipality of the documented brewing milestone" },
  // Oud Bruin: audits/editorial-research/oud-bruin-history/oud-bruin-history-research.json. The brewery histories
  // establish Bellegem and Oudenaarde; Van de Woestijne's 1906 article names
  // Oudenaarde's breweries and their drinking community in Ghent. OpenStreetMap
  // Nominatim reference points, retrieved 2026-11-04: Bellegem village node
  // 710887201, Oudenaarde municipality relation 416207, Gent relation 897671.
  // Settlement scope only; these do not mark exact breweries or the article's
  // writing/publication venue. Full lookup URLs are in the implementation file.
  bellegem: { name: "Bellegem, Belgium", latitude: 50.7777862, longitude: 3.2799523, precision: "city", locationRole: "Village where Ouden Tripel was first brewed" },
  oudenaarde: { name: "Oudenaarde, Belgium", latitude: 50.8433705, longitude: 3.6041443, precision: "city", locationRole: "City of the Oudenaarde brown-beer tradition" },
  ghent: { name: "Ghent, Belgium", latitude: 51.0538286, longitude: 3.7250121, precision: "city", locationRole: "City of the drinking community described in the article" },
  // Scotch Ale / Wee Heavy: audits/editorial-research/scotch-ale-history/scotch-ale-history-research.json. Donnachie's
  // account establishes Edinburgh and London for Younger's trade; the original
  // Lancet report identifies Fowler's Prestonpans beer at London's exhibition.
  // Traquair's history and HES GDL00378 identify Traquair House near Innerleithen.
  // Settlement references inspected 2026-11-04: Wikipedia /wiki/Edinburgh,
  // /wiki/Prestonpans and /wiki/Traquair. These do not locate historical brewing
  // rooms, sales premises or exhibition stands. Traquair is a locality reference.
  edinburgh: { name: "Edinburgh, Scotland", latitude: 55.95333, longitude: -3.18917, precision: "city", locationRole: "Brewing city of William Younger’s ale shipped to London" },
  prestonpans: { name: "Prestonpans, Scotland", latitude: 55.9597, longitude: -2.961, precision: "city", locationRole: "Town where Fowler brewed the Twelve Guinea Ale examined in the report" },
  traquair: { name: "Traquair, Scottish Borders, Scotland", latitude: 55.600, longitude: -3.067, precision: "city", locationRole: "Locality reference for Traquair House, where the historic brewhouse resumed production" },
  // Luppolo di Mare registration: audits/editorial-research/luppolo-di-mare/luppolo-di-mare-research.json. The
  // company listing and official legal details establish Rosignano Marittimo.
  // Municipality reference coordinates, inspected 2026-11-02:
  // https://en.wikipedia.org/wiki/Rosignano_Marittimo. City scope only;
  // this does not identify exact 2017 premises or a brewing installation.
  rosignano_marittimo: { name: "Rosignano Marittimo, Italy", latitude: 43.4, longitude: 10.467, precision: "city", locationRole: "Municipality where Luppolo di Mare was registered as an agricultural business" },
  // Saison history: audits/editorial-research/saison-history/saison-history-research.json. The brewery histories
  // and founder interviews establish Blaugies (Dour), Soy (Érezée), and Kansas
  // City, Missouri for these milestones. OpenStreetMap Nominatim administrative
  // reference points, retrieved 2026-10-31: relations 20016623, 13071650, 141008.
  // Settlement scope only; these do not identify exact historical brewhouses.
  blaugies: { name: "Blaugies (Dour), Belgium", latitude: 50.3662081, longitude: 3.8249096, precision: "city", locationRole: "Village where the Carlier-Pourtois family began brewing at Brasserie de Blaugies" },
  soy_belgium: { name: "Soy (Érezée), Belgium", latitude: 50.2855770, longitude: 5.5100929, precision: "city", locationRole: "Village where Dany Prignon and his father founded Brasserie Fantôme" },
  kansas_city_missouri: { name: "Kansas City, Missouri, USA", latitude: 39.1001050, longitude: -94.5781416, precision: "city", locationRole: "City of Boulevard Brewing Company’s Tank 7 release" },
  // Bière de Garde history: audits/editorial-research/biere-de-garde-history/biere-de-garde-history-research.json.
  // Evans's account locates the documented aged-beer tradition at Lille;
  // the Duyck and Ricour histories establish Jenlain and Saint-Sylvestre-Cappel.
  // French government commune centres, retrieved 2026-10-31:
  // https://geo.api.gouv.fr/communes/59350?fields=nom,centre
  // https://geo.api.gouv.fr/communes/59323?fields=nom,centre
  // https://geo.api.gouv.fr/communes/59546?fields=nom,centre
  // City references only; no historical brewery-building position is implied.
  lille: { name: "Lille, France", latitude: 50.6311, longitude: 3.0468, precision: "city", locationRole: "City whose aged bière de garde tradition and changing consumption Evans documented" },
  jenlain: { name: "Jenlain, France", latitude: 50.3068, longitude: 3.6312, precision: "city", locationRole: "Village where Félix Duyck established his farm-brewery" },
  saint_sylvestre_cappel: { name: "Saint-Sylvestre-Cappel, France", latitude: 50.7768, longitude: 2.55, precision: "city", locationRole: "Village of the Ricour brewery where 3 Monts Blonde was introduced" },
  // Halloween history entries.
  // Naso's original February 1771 manuscript identifies Buckingham County;
  // Buffalo Bill's producer history and Smithsonian locate Owens in Hayward;
  // the 2006 trade report and later interviews identify the Wychwood brewery
  // press-briefing context at Witney. Reference coordinates, inspected
  // 2026-10-28: https://en.wikipedia.org/wiki/Buckingham_County,_Virginia,
  // /wiki/Hayward,_California, and /wiki/Witney. County/city scope only;
  // these do not reconstruct exact historical homes or brewery premises.
  buckingham_county_virginia: { name: "Buckingham County, Virginia, USA", latitude: 37.57, longitude: -78.53, precision: "region", locationRole: "County identified on Naso’s February 1771 pumpkin-ale manuscript" },
  hayward: { name: "Hayward, California, USA", latitude: 37.66882, longitude: -122.080796, precision: "city", locationRole: "City where Bill Owens developed Buffalo Bill’s pumpkin ale" },
  witney: { name: "Witney, England", latitude: 51.78, longitude: -1.49, precision: "city", locationRole: "Town of the brewery where Hobgoblin’s Halloween promotion was presented to the press" },
  // Piggy launch proposal: audits/editorial-research/piggy-brewing/piggy-brewing-research.json. The May 2016
  // BODACC notice and December 2017 Les Tablettes Lorraines report establish
  // Châtel-Saint-Germain as the original business base. Settlement reference
  // coordinates: https://en.wikipedia.org/wiki/Ch%C3%A2tel-Saint-Germain,
  // inspected 2026-10-28. This does not mark a production brewery or the later
  // Liverdun premises, which opened in January 2019.
  chatel_saint_germain: { name: "Châtel-Saint-Germain, France", latitude: 49.1244, longitude: 6.0803, precision: "city", locationRole: "Original base of The Piggy Brewing Company's May 2016 launch" },
  // Blackwatch IPA proposal: sql/blackwatch-ipa/blackwatch-ipa-proposal.sql. Curtin's 2010
  // report establishes Burlington as the city of the first brew. OpenStreetMap
  // Nominatim city relation 199071, retrieved 2026-10-17:
  // https://nominatim.openstreetmap.org/search?q=Burlington%2C%20Vermont%2C%20USA&format=jsonv2&limit=3
  // City reference point; this does not mark the historical brewery premises.
  burlington_vermont: { name: "Burlington, Vermont, USA", latitude: 44.4761601, longitude: -73.2129060, precision: "city", locationRole: "City where Blackwatch IPA was first brewed" },
  // KOMPAAN commercial launch.
  // OpenStreetMap Nominatim city relation 192737, retrieved 2026-10-15:
  // https://nominatim.openstreetmap.org/search?q=The%20Hague%2C%20Netherlands&format=jsonv2&limit=3
  // City reference only. The 2016 AD-based account identifies the first sales
  // at De Paas in The Hague; no earliest production-site coordinate is claimed.
  the_hague: { name: "The Hague, Netherlands", latitude: 52.0799838, longitude: 4.3113461, precision: "city", locationRole: "City of KOMPAAN's commercial launch" },
  // Bruges museum history.
  // Settlement reference coordinates inspected 2026-10-14:
  // https://nl.wikipedia.org/wiki/Mater,
  // https://en.wikipedia.org/wiki/Alken,_Belgium, and /wiki/Bruges.
  // Steenhuffel: OpenStreetMap Nominatim administrative settlement reference,
  // relation 3963728, retrieved 2026-10-14. Historical locations are supported
  // by the entry sources; these points do not mark exact historical premises.
  mater: { name: "Mater, Belgium", latitude: 50.85, longitude: 3.66667, precision: "city", locationRole: "Village of the Roman family brewery origin" },
  alken: { name: "Alken, Belgium", latitude: 50.87611, longitude: 5.30778, precision: "city", locationRole: "Town of the Cristal Pils launch" },
  bruges: { name: "Bruges, Belgium", latitude: 51.20889, longitude: 3.22417, precision: "city", locationRole: "City of the historical brewing milestone" },
  steenhuffel: { name: "Steenhuffel, Belgium", latitude: 50.9954209, longitude: 4.2683305, precision: "city", locationRole: "Village of Palm’s production brewery" },
  // Schwarzbier history.
  // Settlement reference coordinates inspected 2026-10-10:
  // https://wiki.openstreetmap.org/wiki/Bad_K%C3%B6stritz and
  // https://en.wikipedia.org/wiki/Neuzelle. Entry sources establish the
  // historical towns; these reference points do not mark brewery premises.
  bad_koestritz: { name: "Bad Köstritz, Germany", latitude: 50.93, longitude: 12.01, precision: "city", locationRole: "Town of the Köstritzer brewery milestone" },
  neuzelle: { name: "Neuzelle, Germany", latitude: 52.083, longitude: 14.633, precision: "city", locationRole: "Town of the brewery whose Schwarzbier was the subject of the judgment" },
  // Barley Wine history.
  // City reference coordinates inspected 2026-10-10: OpenStreetMap Nominatim
  // search for Sheffield, United Kingdom, and
  // https://en.wikipedia.org/wiki/Dorchester,_Dorset. Entry sources establish
  // the historical cities; these reference points do not mark brewery sites.
  sheffield: { name: "Sheffield, England", latitude: 53.3806626, longitude: -1.4702278, precision: "city", locationRole: "City where Gold Label was first brewed" },
  dorchester: { name: "Dorchester, England", latitude: 50.7154, longitude: -2.4367, precision: "city", locationRole: "City of the original Eldridge Pope release" },
  // Prümer Brauhaus.
  // City reference coordinates: https://en.wikipedia.org/wiki/Pr%C3%BCm,
  // inspected 2026-09-30. Tourist-Information Prümer Land establishes the
  // brewpub's location in Prüm; this reference point is not its exact premises.
  pruem: { name: "Prüm, Germany", latitude: 50.20806, longitude: 6.42444, precision: "city", locationRole: "Town where Prümer Brauhaus opened" },
  // St. Scholastica entries.
  // City reference coordinates: https://en.wikipedia.org/wiki/Oxford,
  // inspected 2026-09-29. Museum of Oxford and I. G. Philip establish the
  // historical town; this does not mark the tavern or the charter's issue site.
  oxford: { name: "Oxford, England", latitude: 51.75194, longitude: -1.25778, precision: "city", locationRole: "Town of the riot and the subsequent university oversight of ale" },
  // Bruges museum research proposal: city reference points from
  // https://en.wikipedia.org/wiki/Utrecht and /wiki/Menen, inspected 2026-09-27.
  // The entry sources establish the historical cities, not exact premises.
  utrecht: { name: "Utrecht, Netherlands", latitude: 52.09083, longitude: 5.12167, precision: "city", locationRole: "City that regulated the sale of kuit and Hamburg beer" },
  menen: { name: "Menen, Belgium", latitude: 50.8, longitude: 3.117, precision: "city", locationRole: "Flemish city whose sixteenth-century brewing industry is documented" },
  // Zoigl reference coordinates from
  // German Wikipedia: Neuhaus_(Windischeschenbach), Windischeschenbach,
  // Falkenberg_(Oberpfalz); English Wikipedia: Mitterteich, Eslarn,
  // Upper_Palatinate. Inspected 2026-09-18. Settlement/region scope only.
  neuhaus_windischeschenbach: { name: "Neuhaus (Windischeschenbach), Germany", latitude: 49.8005222, longitude: 12.1654611, precision: "city", locationRole: "Community named in the recognition of Upper Palatinate Zoigl culture" },
  windischeschenbach: { name: "Windischeschenbach, Germany", latitude: 49.80303, longitude: 12.15487, precision: "city", locationRole: "Community named in the recognition of Upper Palatinate Zoigl culture" },
  falkenberg_oberpfalz: { name: "Falkenberg (Upper Palatinate), Germany", latitude: 49.8580556, longitude: 12.2244444, precision: "city", locationRole: "Community named in the recognition of Upper Palatinate Zoigl culture" },
  mitterteich: { name: "Mitterteich, Germany", latitude: 49.933, longitude: 12.233, precision: "city", locationRole: "Community named in the recognition of Upper Palatinate Zoigl culture" },
  eslarn: { name: "Eslarn, Germany", latitude: 49.58250, longitude: 12.52111, precision: "city", locationRole: "Community named in the recognition of Upper Palatinate Zoigl culture" },
  upper_palatinate: { name: "Upper Palatinate, Germany", latitude: 49.3, longitude: 12.2, precision: "region", locationRole: "Region of the communal brewing tradition represented by the registered trademark" },
  // Göbekli Tepe / HBCon.
  // UNESCO, https://whc.unesco.org/en/list/1572/, inspected 2026-09-17:
  // N37 13 23.671 E38 55 20.51. Site reference point, not a vessel findspot.
  gobekli_tepe: { name: "Göbekli Tepe, Turkey", latitude: 37.2232419, longitude: 38.9223639, precision: "exact", locationRole: "Archaeological site of the grain-processing and possible brewing evidence" },
  // Bremen city reference point
  // from https://en.wikipedia.org/wiki/Bremen, inspected 2026-09-17. Historical
  // locations are supported by each entry's sources; this is not an exact site.
  bremen: { name: "Bremen, Germany", latitude: 53.07583, longitude: 8.80722, precision: "city", locationRole: "City of the brewery milestone" },
  // Eremita and brewery locations.
  // Settlement coordinates: English Wikipedia articles /wiki/Mainz and
  // /wiki/Esmoriz, inspected 2026-09-15. Historical evidence and the distinction
  // between Tough Love's early homebrewing and later brewery are in the proposal.
  mainz: { name: "Mainz, Germany", latitude: 49.99944, longitude: 8.27361, precision: "city", locationRole: "City of Schwarze Rose's early contract-brewing partner" },
  esmoriz: { name: "Esmoriz, Portugal", latitude: 40.955, longitude: -8.627, precision: "city", locationRole: "Later brewery location described in entry; 2017 homebrewing site unconfirmed" },
  // Baltic porter.
  // Area coordinates: respective English Wikipedia articles, inspected 2026-09-14:
  // https://en.wikipedia.org/wiki/Żywiec, /wiki/Helsinki, /wiki/Russia.
  // Historical location evidence is included in the SQL sources and comments.
  zywiec: { name: "Żywiec, Poland", latitude: 49.68917, longitude: 19.20583, precision: "city", locationRole: "Town where the brewery introduced porter" },
  helsinki: { name: "Helsinki, Finland", latitude: 60.17083, longitude: 24.93750, precision: "city", locationRole: "City where the modern porter was developed" },
  // Sahti locations.
  // The 2001 EU application names Suomen Sahtiseura ry at an address in Lammi:
  // https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=OJ:C:2001:125:FULL
  // Municipality reference coordinates: https://en.wikipedia.org/wiki/Lammi,
  // inspected 2026-09-18; not the association's exact premises or the EU decision site.
  lammi: { name: "Lammi, Kanta-Häme, Finland", latitude: 61.07917, longitude: 25.01111, precision: "city", locationRole: "Municipality of the applicant association within the Sahti heartlands" },
  russia: { name: "Russia", latitude: 66, longitude: 94, precision: "country", locationRole: "Country of the porter launch; exact historical plant not established" },
  // Seven-brewery coordinates: Wikipedia place articles, inspected 2026-09-14.
  // These locate settlements/countries, not exact brewery premises.
  dordrecht: { name: "Dordrecht, Netherlands", latitude: 51.79583, longitude: 4.67833, precision: "city", locationRole: "Contract-brewing business base stated in entry" },
  birenbach: { name: "Birenbach, Germany", latitude: 48.74750, longitude: 9.66333, precision: "city", locationRole: "Town of the brewery receiving organic certification" },
  schmelz: { name: "Schmelz, Germany", latitude: 49.434422, longitude: 6.845341, precision: "city", locationRole: "Town where the Brauhaus was established" },
  breukelen: { name: "Breukelen, Netherlands", latitude: 52.17167, longitude: 5.00167, precision: "city", locationRole: "Founding town of the contract-brewing business" },
  bingen_am_rhein: { name: "Bingen am Rhein, Germany", latitude: 49.967, longitude: 7.900, precision: "city", locationRole: "Town hosting the festival appearance" },
  portugal: { name: "Portugal", latitude: 39, longitude: -8, precision: "country", locationRole: "Country of the early homebrewing project" },
  // Croatia: city coordinates from the respective English Wikipedia articles,
  // inspected 2026-09-11.
  // These mark cities, not exact historical premises or modern brewery addresses.
  osijek: { name: "Osijek, Croatia", latitude: 45.55556, longitude: 18.69444, precision: "city", locationRole: "City stated in entry" },
  daruvar: { name: "Daruvar, Croatia", latitude: 45.592895, longitude: 17.223685, precision: "city", locationRole: "Town stated in entry" },
  karlovac: { name: "Karlovac, Croatia", latitude: 45.483, longitude: 15.550, precision: "city", locationRole: "City stated in entry" },
  zagreb: { name: "Zagreb, Croatia", latitude: 45.81306, longitude: 15.97750, precision: "city", locationRole: "City stated in entry" },
  // Four Croatian breweries.
  // Settlement coordinates: https://en.wikipedia.org/wiki/Dubrovnik and
  // https://en.wikipedia.org/wiki/Ku%C4%87an_Marof, inspected 2026-09-22.
  // These locate settlements, not brewery premises; roles distinguish origin,
  // contract production, and public launch. Historical evidence is in the SQL.
  dubrovnik: { name: "Dubrovnik, Croatia", latitude: 42.64028, longitude: 18.10833, precision: "city", locationRole: "Home city of the brewer behind the commercial debut" },
  kucan_marof: { name: "Kučan Marof, Croatia", latitude: 46.29056, longitude: 16.37250, precision: "city", locationRole: "Settlement of the initial contract brewing" },
  // Settlement coordinates: https://en.wikipedia.org/wiki/Split,_Croatia and
  // https://en.wikipedia.org/wiki/Hvar_(city), inspected 2026-09-18.
  split: { name: "Split, Croatia", latitude: 43.51000, longitude: 16.44000, precision: "city", locationRole: "City where the brewery was founded" },
  hvar: { name: "Hvar, Croatia", latitude: 43.17139, longitude: 16.44333, precision: "city", locationRole: "Town of the company's establishment; not an exact brewing site" },
  // Settlement coordinates: respective English Wikipedia place articles, 2026-09-08.
  // City precision locates the settlement, not an exact historical brewery or hop garden.
  senozece: { name: "Senožeče, Slovenia", latitude: 45.7186583, longitude: 14.0395028, precision: "city", locationRole: "Settlement stated in entry" },
  lasko: { name: "Laško, Slovenia", latitude: 46.1563028, longitude: 15.2386167, precision: "city", locationRole: "Town stated in entry" },
  ljubljana: { name: "Ljubljana, Slovenia", latitude: 46.05139, longitude: 14.50611, precision: "city", locationRole: "City stated in entry" },
  zalec: { name: "Žalec, Slovenia", latitude: 46.2509972, longitude: 15.1639389, precision: "city", locationRole: "Town stated in entry" },
  ajdovscina: { name: "Ajdovščina, Slovenia", latitude: 45.88611, longitude: 13.90972, precision: "city", locationRole: "Town stated in entry" },
  // Administrative/settlement coordinates: OpenStreetMap Nominatim, 2026-09-05.
  // Named areas only; no exact brewery or equipment-installation coordinates asserted.
  boras: { name: "Borås, Sweden", latitude: 57.7210839, longitude: 12.9407407, precision: "city", locationRole: "City stated in entry" },
  denmark: { name: "Denmark", latitude: 55.6702490, longitude: 10.3333283, precision: "country", locationRole: "Country scope stated in entry" },
  s_hertogenbosch: { name: "’s-Hertogenbosch, Netherlands", latitude: 51.6889387, longitude: 5.3031160, precision: "city", locationRole: "City stated in entry" },
  seattle: { name: "Seattle, Washington, United States", latitude: 47.6038321, longitude: -122.3300620, precision: "city", locationRole: "City stated in entry" },
  addis_ababa: { name: "Addis Ababa, Ethiopia", latitude: 9.0358119, longitude: 38.7524315, precision: "city", locationRole: "City stated in entry" },
  adamstown: { name: "Adamstown, Pennsylvania, United States", latitude: 40.2412, longitude: -76.0577, precision: "city", locationRole: "Borough stated in entry" },
  achouffe: { name: "Achouffe, Belgium", latitude: 50.15, longitude: 5.745, precision: "city", locationRole: "Village stated in entry" },
  akron: { name: "Akron, Ohio, United States", latitude: 41.083064, longitude: -81.518485, precision: "city", locationRole: "City stated in entry" },
  alkmaar: { name: "Alkmaar, Netherlands", latitude: 52.6008538, longitude: 4.8170994, precision: "city", locationRole: "City stated in entry" },
  argentina: { name: "Argentina", latitude: -34.9964963, longitude: -64.9672817, precision: "country", locationRole: "Country scope stated in entry" },
  amsterdam: { name: "Amsterdam, Netherlands", latitude: 52.3730796, longitude: 4.8924534, precision: "city", locationRole: "City stated in entry" },
  augsburg: { name: "Augsburg, Germany", latitude: 48.3690341, longitude: 10.8979522, precision: "city", locationRole: "City stated in entry" },
  australia: { name: "Australia", latitude: -24.7761086, longitude: 134.755, precision: "country", locationRole: "Country scope stated in entry" },
  // Settlement coordinates: UK PCGN Netherlands Toponymic Factfile (2025), p. 11.
  // https://assets.publishing.service.gov.uk/media/68aee36c960e2d135b4c8e76/Netherlands_Toponymic_Factfile.pdf
  baarle_hertog: { name: "Baarle-Hertog, Belgium", latitude: 51.445278, longitude: 4.929444, precision: "city", locationRole: "Municipality stated in entry" },
  baltimore: { name: "Baltimore, Maryland, United States", latitude: 39.2908816, longitude: -76.610759, precision: "city", locationRole: "City stated in entry" },
  bamberg: { name: "Bamberg, Germany", latitude: 49.8916044, longitude: 10.8868478, precision: "city", locationRole: "City stated in entry" },
  bayreuth: { name: "Bayreuth, Germany", latitude: 49.9446345, longitude: 11.5743543, precision: "city", locationRole: "City stated in entry" },
  boernicke: { name: "Gutshof Börnicke, Bernau bei Berlin, Germany", latitude: 52.6630156, longitude: 13.634126, precision: "exact", locationRole: "First brewing site stated in entry" },
  bavaria: {
    name: "Bavaria, Germany",
    latitude: 48.9467562,
    longitude: 11.4038717,
    precision: "region",
    locationRole: "Regional scope stated in entry",
  },
  beersel: { name: "Beersel, Belgium", latitude: 50.7477333, longitude: 4.3065648, precision: "city", locationRole: "Municipality stated in entry" },
  belgium: { name: "Belgium", latitude: 50.6402809, longitude: 4.6667145, precision: "country", locationRole: "Country scope stated in entry" },
  brazil: { name: "Brazil", latitude: -10.3333333, longitude: -53.2, precision: "country", locationRole: "Country scope stated in entry" },
  burkina_faso: { name: "Burkina Faso", latitude: 12.0753083, longitude: -1.6880314, precision: "country", locationRole: "Country scope stated in entry" },
  berlin: { name: "Berlin, Germany", latitude: 52.5173885, longitude: 13.3951309, precision: "city", locationRole: "City stated in entry" },
  berlin_maryland: { name: "Berlin, Maryland, United States", latitude: 38.3311, longitude: -75.214, precision: "city", locationRole: "Town stated in entry" },
  brno: { name: "Brno, Czechia", latitude: 49.1922443, longitude: 16.6113382, precision: "city", locationRole: "City stated in entry" },
  broumy: { name: "Broumy, Czechia", latitude: 49.9407784, longitude: 13.8382447, precision: "city", locationRole: "Municipality stated in entry" },
  brooklyn: { name: "Brooklyn, New York, United States", latitude: 40.6526006, longitude: -73.9497211, precision: "city", locationRole: "Borough stated in entry" },
  brussels: { name: "Brussels, Belgium", latitude: 50.8467372, longitude: 4.352493, precision: "city", locationRole: "City stated in entry" },
  cerro_baul: { name: "Cerro Baúl, Peru", latitude: -17.1130968, longitude: -70.8615919, precision: "exact", locationRole: "Named archaeological site stated in entry" },
  chimay: { name: "Chimay, Belgium", latitude: 50.0356458, longitude: 4.3212573, precision: "city", locationRole: "Municipality stated in entry" },
  boulder: { name: "Boulder, Colorado, United States", latitude: 40.0149856, longitude: -105.270545, precision: "city", locationRole: "City stated in entry" },
  buggenhout: { name: "Buggenhout, Belgium", latitude: 51.0159, longitude: 4.2017, precision: "city", locationRole: "Municipality stated in entry" },
  borgorose: { name: "Borgorose, Italy", latitude: 42.1933543, longitude: 13.2338183, precision: "city", locationRole: "Municipality stated in entry" },
  breendonk: { name: "Breendonk, Belgium", latitude: 51.0424768, longitude: 4.3244863, precision: "city", locationRole: "Village stated in entry" },
  burton: { name: "Burton upon Trent, England", latitude: 52.802742, longitude: -1.629917, precision: "city", locationRole: "Town stated in entry" },
  campodarsego: { name: "Campodarsego, Italy", latitude: 45.4990693, longitude: 11.9235281, precision: "city", locationRole: "Municipality stated in entry" },
  ceske_budejovice: { name: "České Budějovice, Czechia", latitude: 48.9747357, longitude: 14.474285, precision: "city", locationRole: "City stated in entry" },
  czechia: { name: "Czechia", latitude: 49.7439047, longitude: 15.3381061, precision: "country", locationRole: "Country scope stated in entry" },
  chicago: { name: "Chicago, Illinois, United States", latitude: 41.8755616, longitude: -87.6244212, precision: "city", locationRole: "City stated in entry" },
  chico: { name: "Chico, California, United States", latitude: 39.7285, longitude: -121.8375, precision: "city", locationRole: "City stated in entry" },
  cologne: { name: "Cologne, Germany", latitude: 50.938361, longitude: 6.959974, precision: "city", locationRole: "City stated in entry" },
  copenhagen: { name: "Copenhagen, Denmark", latitude: 55.6867243, longitude: 12.5700724, precision: "city", locationRole: "City stated in entry" },
  copan: { name: "Copán, Honduras", latitude: 14.8958685, longitude: -88.9255812, precision: "region", locationRole: "Archaeological region stated in entry" },
  corbie: { name: "Corbie, France", latitude: 49.9082911, longitude: 2.5110728, precision: "city", locationRole: "Town stated in entry" },
  connecticut: { name: "Connecticut, United States", latitude: 41.6500201, longitude: -72.7342163, precision: "region", locationRole: "State stated in entry" },
  corvallis: { name: "Corvallis, Oregon, United States", latitude: 44.5645659, longitude: -123.2620435, precision: "city", locationRole: "City stated in entry" },
  county_kerry: { name: "County Kerry, Ireland", latitude: 52.1453345, longitude: -9.5174011, precision: "region", locationRole: "County stated in entry" },
  des_moines: { name: "Des Moines, Iowa, United States", latitude: 41.5868654, longitude: -93.6249494, precision: "city", locationRole: "City stated in entry" },
  dortmund: { name: "Dortmund, Germany", latitude: 51.5142273, longitude: 7.4652789, precision: "city", locationRole: "City stated in entry" },
  dublin: { name: "Dublin, Ireland", latitude: 53.3493795, longitude: -6.2605593, precision: "city", locationRole: "City stated in entry" },
  dollnitz: { name: "Döllnitz, Germany", latitude: 51.4081452, longitude: 12.0283453, precision: "city", locationRole: "Village stated in entry" },
  deir_el_bahri: { name: "Deir el-Bahri, Egypt", latitude: 25.7360564, longitude: 32.6067422, precision: "exact", locationRole: "Named archaeological site stated in entry" },
  dusseldorf: { name: "Düsseldorf, Germany", latitude: 51.2254018, longitude: 6.7763137, precision: "city", locationRole: "City stated in entry" },
  durban: { name: "Durban, South Africa", latitude: -29.8618145, longitude: 31.009909, precision: "city", locationRole: "City stated in entry" },
  erding: { name: "Erding, Germany", latitude: 48.306, longitude: 11.906, precision: "city", locationRole: "City stated in brewery name" },
  einbeck: { name: "Einbeck, Germany", latitude: 51.8222338, longitude: 9.8991418, precision: "city", locationRole: "City stated in entry" },
  england: { name: "England, United Kingdom", latitude: 52.5310214, longitude: -1.2649062, precision: "country", locationRole: "Country scope stated in entry" },
  europe: { name: "Europe", latitude: 51.0, longitude: 10.0, precision: "region", locationRole: "Continental scope stated in entry" },
  east_boston: { name: "East Boston, Massachusetts, United States", latitude: 42.3751, longitude: -71.039, precision: "city", locationRole: "Neighborhood stated in entry" },
  esen: { name: "Esen, Belgium", latitude: 51.029, longitude: 2.901, precision: "city", locationRole: "Village stated in entry" },
  estes_park: { name: "Estes Park, Colorado, United States", latitude: 40.3772, longitude: -105.5217, precision: "city", locationRole: "Town stated in entry" },
  egypt: { name: "Egypt", latitude: 26.2540493, longitude: 29.2675469, precision: "country", locationRole: "Country scope stated in entry" },
  el_shincal: { name: "El Shincal de Quimivil, Argentina", latitude: -27.6863889, longitude: -67.1788889, precision: "exact", locationRole: "Named archaeological site stated in entry" },
  formello: { name: "Formello, Italy", latitude: 42.082521, longitude: 12.400273, precision: "city", locationRole: "Municipality stated in entry" },
  finland: { name: "Finland", latitude: 63.2467777, longitude: 25.9209164, precision: "country", locationRole: "Country scope stated in entry" },
  france: { name: "France", latitude: 46.603354, longitude: 1.8883335, precision: "country", locationRole: "Country scope stated in entry" },
  frankfurt: { name: "Frankfurt am Main, Germany", latitude: 50.1106444, longitude: 8.6820917, precision: "city", locationRole: "City stated in entry" },
  fort_bragg: { name: "Fort Bragg, California, United States", latitude: 39.4457, longitude: -123.8044, precision: "city", locationRole: "City stated in entry" },
  fraserburgh: { name: "Fraserburgh, Scotland", latitude: 57.6935974, longitude: -2.0051497, precision: "city", locationRole: "Town stated in entry" },
  gatineau: { name: "Gatineau, Quebec, Canada", latitude: 45.4277659, longitude: -75.710976, precision: "city", locationRole: "City stated in entry" },
  germany: {
    name: "Germany",
    latitude: 51.1638175,
    longitude: 10.4478313,
    precision: "country",
    locationRole: "Country scope stated in entry",
  },
  golden: { name: "Golden, Colorado, United States", latitude: 39.7546349, longitude: -105.22058, precision: "city", locationRole: "City stated in entry" },
  godin_tepe: { name: "Godin Tepe, Iran", latitude: 34.5166667, longitude: 48.0666667, precision: "exact", locationRole: "Named archaeological site stated in entry" },
  grand_rapids: { name: "Grand Rapids, Michigan, United States", latitude: 42.9632425, longitude: -85.6678639, precision: "city", locationRole: "City stated in entry" },
  gundelfingen: { name: "Gundelfingen an der Donau, Germany", latitude: 48.5534351, longitude: 10.3678266, precision: "city", locationRole: "City stated in entry" },
  guyana: { name: "Guyana", latitude: 4.8417097, longitude: -58.6416891, precision: "country", locationRole: "Country scope stated in entry" },
  goslar: { name: "Goslar, Germany", latitude: 51.9059936, longitude: 10.4266284, precision: "city", locationRole: "City stated in entry" },
  // Freising administrative centroid: OpenStreetMap Nominatim, 2026-09-05.
  freising: { name: "Freising, Germany", latitude: 48.4008273, longitude: 11.7439565, precision: "city", locationRole: "City containing Weihenstephan" },
  gothenburg: { name: "Gothenburg, Sweden", latitude: 57.7072326, longitude: 11.9670171, precision: "city", locationRole: "City stated in entry" },
  giza: { name: "Giza, Egypt", latitude: 29.9870753, longitude: 31.2118063, precision: "city", locationRole: "City or settlement area stated in entry" },
  grodzisk: { name: "Grodzisk Wielkopolski, Poland", latitude: 52.2263198, longitude: 16.3628106, precision: "city", locationRole: "City stated in entry" },
  haarlem: { name: "Haarlem, Netherlands", latitude: 52.3885317, longitude: 4.6388048, precision: "city", locationRole: "City stated in entry" },
  hamburg: { name: "Hamburg, Germany", latitude: 53.5501721, longitude: 10.0013165, precision: "city", locationRole: "City stated in entry" },
  hannover: { name: "Hannover, Germany", latitude: 52.3744779, longitude: 9.7385532, precision: "city", locationRole: "City stated in entry" },
  hoegaarden: { name: "Hoegaarden, Belgium", latitude: 50.7741896, longitude: 4.8870343, precision: "city", locationRole: "Municipality stated in entry" },
  homburg: { name: "Homburg, Germany", latitude: 49.32146, longitude: 7.3409031, precision: "city", locationRole: "City stated in entry" },
  hull: { name: "Hüll, Germany", latitude: 48.6011271, longitude: 11.6772816, precision: "city", locationRole: "Village stated in entry" },
  hamont_achel: { name: "Hamont-Achel, Belgium", latitude: 51.2548442, longitude: 5.4802209, precision: "city", locationRole: "Municipality stated in entry" },
  humpolec: { name: "Humpolec, Czechia", latitude: 49.5418861, longitude: 15.3586709, precision: "city", locationRole: "Town stated in entry" },
  hierakonpolis: { name: "Hierakonpolis, Egypt", latitude: 25.0891844, longitude: 32.7728076, precision: "exact", locationRole: "Named archaeological site stated in entry" },
  ilsenburg: { name: "Ilsenburg, Germany", latitude: 51.8667349, longitude: 10.6831785, precision: "city", locationRole: "Town stated in entry" },
  ingolstadt: { name: "Ingolstadt, Germany", latitude: 48.7630165, longitude: 11.4250395, precision: "city", locationRole: "City stated in entry" },
  issum: { name: "Issum, Germany", latitude: 51.5347321, longitude: 6.4245085, precision: "city", locationRole: "Municipality stated in entry" },
  italy: { name: "Italy", latitude: 42.6384261, longitude: 12.674297, precision: "country", locationRole: "Country scope stated in entry" },
  iraq: { name: "Iraq", latitude: 33.0955793, longitude: 44.1749775, precision: "country", locationRole: "Modern country containing the stated historical region" },
  jiahu: { name: "Jiahu, Henan, China", latitude: 33.6139722, longitude: 113.662, precision: "exact", locationRole: "Named archaeological site stated in entry" },
  japan: { name: "Japan", latitude: 36.5748441, longitude: 139.2394179, precision: "country", locationRole: "Country scope stated in entry" },
  juneau: { name: "Juneau, Alaska, United States", latitude: 58.3019, longitude: -134.4197, precision: "city", locationRole: "City stated in entry" },
  kelheim: { name: "Kelheim, Germany", latitude: 48.91849, longitude: 11.8722777, precision: "city", locationRole: "City stated in entry" },
  korbel: { name: "Korbel, California, United States", latitude: 40.8704078, longitude: -123.9583922, precision: "city", locationRole: "Community stated in entry" },
  kent: { name: "Kent, England", latitude: 51.2070749, longitude: 0.7210362, precision: "region", locationRole: "County stated in entry" },
  kwazulu_natal: { name: "KwaZulu-Natal, South Africa", latitude: -28.503833, longitude: 30.8875009, precision: "region", locationRole: "Regional scope stated in entry" },
  lagos: { name: "Lagos, Nigeria", latitude: 6.4550575, longitude: 3.3941795, precision: "city", locationRole: "City stated in entry" },
  leipzig: { name: "Leipzig, Germany", latitude: 51.3406321, longitude: 12.3747329, precision: "city", locationRole: "City stated in entry" },
  leffe: { name: "Leffe, Dinant, Belgium", latitude: 50.2688951, longitude: 4.9062308, precision: "city", locationRole: "Named locality stated in entry" },
  la_trappe_abbey: { name: "La Trappe Abbey, France", latitude: 48.6375489, longitude: 0.5735655, precision: "exact", locationRole: "Named abbey stated in entry" },
  liege: { name: "Liège, Belgium", latitude: 50.6450944, longitude: 5.5736112, precision: "city", locationRole: "City stated in entry" },
  leuven: { name: "Leuven, Belgium", latitude: 50.879202, longitude: 4.7011675, precision: "city", locationRole: "City stated in entry" },
  linz: { name: "Linz, Austria", latitude: 48.3059078, longitude: 14.286198, precision: "city", locationRole: "City stated in entry" },
  london: { name: "London, England", latitude: 51.5074456, longitude: -0.1277653, precision: "city", locationRole: "City stated in entry" },
  los_angeles: { name: "Los Angeles, California, United States", latitude: 34.0536909, longitude: -118.242766, precision: "city", locationRole: "City stated in entry" },
  lower_yangzi: { name: "Lower Yangzi region, China", latitude: 30.5, longitude: 120.0, precision: "region", locationRole: "Regional scope stated in entry" },
  luxembourg: { name: "Luxembourg", latitude: 49.8158683, longitude: 6.1296751, precision: "country", locationRole: "Country scope stated in entry" },
  lviv: { name: "Lviv, Ukraine", latitude: 49.841952, longitude: 24.0315921, precision: "city", locationRole: "City stated in entry" },
  latvia: { name: "Latvia", latitude: 56.8406494, longitude: 24.7537645, precision: "country", locationRole: "Country scope stated in entry" },
  lyons: { name: "Lyons, Colorado, United States", latitude: 40.224432, longitude: -105.270532, precision: "city", locationRole: "Town stated in entry" },
  lorrach: { name: "Lörrach, Germany", latitude: 47.6120896, longitude: 7.6607218, precision: "city", locationRole: "City stated in entry" },
  lubeck: { name: "Lübeck, Germany", latitude: 53.866444, longitude: 10.684738, precision: "city", locationRole: "City stated in entry" },
  lurago_marinone: { name: "Lurago Marinone, Italy", latitude: 45.705775, longitude: 8.981338, precision: "city", locationRole: "Municipality stated in entry" },
  manila: { name: "Manila, Philippines", latitude: 14.5904492, longitude: 120.9803621, precision: "city", locationRole: "City stated in entry" },
  madison: { name: "Madison, Wisconsin, United States", latitude: 43.07469, longitude: -89.3841663, precision: "city", locationRole: "City stated in entry" },
  malle: { name: "Malle, Belgium", latitude: 51.2968544, longitude: 4.693771, precision: "city", locationRole: "Seat of the International Trappist Association" },
  maxeville: { name: "Maxéville, France", latitude: 48.7119046, longitude: 6.1641314, precision: "city", locationRole: "Municipality stated in entry" },
  mexico: { name: "Mexico", latitude: 23.6585116, longitude: -102.0077097, precision: "country", locationRole: "Country scope stated in entry" },
  middelburg: { name: "Middelburg, Netherlands", latitude: 51.4996784, longitude: 3.6137371, precision: "city", locationRole: "City stated in entry" },
  michelstadt: { name: "Michelstadt, Germany", latitude: 49.6758, longitude: 9.0039, precision: "city", locationRole: "City stated in brewery name" },
  milan: { name: "Milan, Italy", latitude: 45.4641943, longitude: 9.1896346, precision: "city", locationRole: "City stated in entry" },
  milwaukee: { name: "Milwaukee, Wisconsin, United States", latitude: 43.0386475, longitude: -87.9090751, precision: "city", locationRole: "City stated in entry" },
  mijiaya: { name: "Mijiaya, Shaanxi, China", latitude: 34.3, longitude: 109.03, precision: "exact", locationRole: "Named archaeological site stated in entry" },
  mundolsheim: { name: "Mundolsheim, France", latitude: 48.6416216, longitude: 7.7150066, precision: "city", locationRole: "Municipality stated in entry" },
  monticello: { name: "Monticello, Virginia, United States", latitude: 38.0103192, longitude: -78.452333, precision: "exact", locationRole: "Named historical site stated in entry" },
  montreal: { name: "Montréal, Canada", latitude: 45.5031824, longitude: -73.5698065, precision: "city", locationRole: "City stated in entry" },
  new_york_city: { name: "New York City, United States", latitude: 40.7127281, longitude: -74.0060152, precision: "city", locationRole: "City stated in entry" },
  newark: { name: "Newark, New Jersey, United States", latitude: 40.735657, longitude: -74.172367, precision: "city", locationRole: "City stated in entry" },
  north_america: { name: "North America", latitude: 46.283, longitude: -100.0, precision: "region", locationRole: "Continental scope stated in entry" },
  northern_great_plains: { name: "Northern Great Plains, United States", latitude: 47.0, longitude: -101.0, precision: "region", locationRole: "Regional scope stated in entry" },
  munich: {
    name: "Munich, Germany",
    latitude: 48.1371079,
    longitude: 11.5753822,
    precision: "city",
    locationRole: "City stated in entry",
  },
  nairobi: { name: "Nairobi, Kenya", latitude: -1.2890006, longitude: 36.8172812, precision: "city", locationRole: "City stated in entry" },
  netherlands: { name: "Netherlands", latitude: 52.2434979, longitude: 5.6343227, precision: "country", locationRole: "Country scope stated in entry" },
  new_south_wales: { name: "New South Wales, Australia", latitude: -32.1629594, longitude: 147.0320469, precision: "region", locationRole: "Regional scope stated in entry" },
  norway: { name: "Norway", latitude: 64.5731537, longitude: 11.5280364, precision: "country", locationRole: "Country scope stated in entry" },
  nigeria: { name: "Nigeria", latitude: 9.6000359, longitude: 7.9999721, precision: "country", locationRole: "Country scope stated in entry" },
  nova_scotia: { name: "Nova Scotia, Canada", latitude: 45.1960403, longitude: -63.1653789, precision: "region", locationRole: "Province stated in entry" },
  oberlin: { name: "Oberlin, Ohio, United States", latitude: 41.2939386, longitude: -82.2173786, precision: "city", locationRole: "City stated in entry" },
  orval_abbey: { name: "Orval Abbey, Belgium", latitude: 49.63865, longitude: 5.347717, precision: "exact", locationRole: "Named abbey stated in entry" },
  pilsen: { name: "Pilsen, Czechia", latitude: 49.7477415, longitude: 13.3775249, precision: "city", locationRole: "City stated in entry" },
  pajottenland: { name: "Pajottenland, Belgium", latitude: 50.78, longitude: 4.14, precision: "region", locationRole: "Regional scope stated in entry" },
  piozzo: { name: "Piozzo, Italy", latitude: 44.5190599, longitude: 7.882698, precision: "city", locationRole: "Municipality stated in entry" },
  poland: { name: "Poland", latitude: 52.215933, longitude: 19.134422, precision: "country", locationRole: "Country scope stated in entry" },
  philadelphia: { name: "Philadelphia, Pennsylvania, United States", latitude: 39.9527237, longitude: -75.1635262, precision: "city", locationRole: "City stated in entry" },
  ponitz: { name: "Pönitz, Scharbeutz, Germany", latitude: 54.0431655, longitude: 10.6802893, precision: "city", locationRole: "Village stated in entry" },
  portland: { name: "Portland, Oregon, United States", latitude: 45.5202471, longitude: -122.674194, precision: "city", locationRole: "City stated in entry" },
  pottsville: { name: "Pottsville, Pennsylvania, United States", latitude: 40.6851324, longitude: -76.1953701, precision: "city", locationRole: "City stated in entry" },
  pittsburgh: {
    name: "Pittsburgh, Pennsylvania, United States",
    latitude: 40.4406968,
    longitude: -80.0025666,
    precision: "city",
    locationRole: "City stated in entry",
  },
  prague: { name: "Prague, Czechia", latitude: 50.0874654, longitude: 14.4212535, precision: "city", locationRole: "City stated in entry" },
  quebec_city: { name: "Quebec City, Canada", latitude: 46.8137431, longitude: -71.2084061, precision: "city", locationRole: "City stated in entry" },
  qingdao: { name: "Qingdao, China", latitude: 36.0663249, longitude: 120.3777659, precision: "city", locationRole: "City stated in entry" },
  roeselare: { name: "Roeselare, Belgium", latitude: 50.9449511, longitude: 3.1243935, precision: "city", locationRole: "City stated in entry" },
  rochester: { name: "Rochester, New York, United States", latitude: 43.157285, longitude: -77.615214, precision: "city", locationRole: "City stated in entry" },
  richmond: { name: "Richmond, Virginia, United States", latitude: 37.5385087, longitude: -77.43428, precision: "city", locationRole: "City stated in entry" },
  rochefort: { name: "Rochefort, Belgium", latitude: 50.15542, longitude: 5.1752822, precision: "city", locationRole: "Municipality stated in entry" },
  raqefet_cave: { name: "Raqefet Cave, Israel", latitude: 32.65404, longitude: 35.0774, precision: "exact", locationRole: "Named archaeological cave stated in entry" },
  rome: { name: "Rome, Italy", latitude: 41.8933203, longitude: 12.4829321, precision: "city", locationRole: "City stated in entry" },
  romrod: { name: "Romrod, Germany", latitude: 50.713857, longitude: 9.219045, precision: "city", locationRole: "Town stated in entry" },
  rethmar: { name: "Rethmar, Germany", latitude: 52.3161111, longitude: 10.0036111, precision: "city", locationRole: "Village stated in entry" },
  saint_louis: { name: "St. Louis, Missouri, United States", latitude: 38.6254063, longitude: -90.190009, precision: "city", locationRole: "City stated in entry" },
  saint_flavie: { name: "Sainte-Flavie, Quebec, Canada", latitude: 48.610347, longitude: -68.2304479, precision: "city", locationRole: "Municipality stated in entry" },
  sarajevo: { name: "Sarajevo, Bosnia and Herzegovina", latitude: 43.8570713, longitude: 18.4126147, precision: "city", locationRole: "City stated in entry" },
  saarbrucken: { name: "Saarbrücken, Germany", latitude: 49.234362, longitude: 6.996379, precision: "city", locationRole: "City stated in entry" },
  salisbury: { name: "Salisbury, England", latitude: 51.0690613, longitude: -1.7954134, precision: "city", locationRole: "City stated in entry" },
  san_francisco: { name: "San Francisco, California, United States", latitude: 37.7879363, longitude: -122.4075201, precision: "city", locationRole: "City stated in entry" },
  santa_ynez_valley: { name: "Santa Ynez Valley, California, United States", latitude: 34.65, longitude: -120.02, precision: "region", locationRole: "Valley stated in entry" },
  sapporo: { name: "Sapporo, Japan", latitude: 43.061936, longitude: 141.3542924, precision: "city", locationRole: "City stated in entry" },
  seeon: { name: "Seeon, Germany", latitude: 47.9765682, longitude: 12.4598714, precision: "city", locationRole: "Village stated in entry" },
  sint_niklaas: { name: "Sint-Niklaas, Belgium", latitude: 51.1686993, longitude: 4.1019296, precision: "city", locationRole: "City stated in entry" },
  sonoma_county: { name: "Sonoma County, California, United States", latitude: 38.5110803, longitude: -122.8473388, precision: "region", locationRole: "County containing the stated locality" },
  south_korea: { name: "South Korea", latitude: 36.638392, longitude: 127.6961188, precision: "country", locationRole: "Country scope stated in entry" },
  scotland: { name: "Scotland, United Kingdom", latitude: 56.7861112, longitude: -4.1140518, precision: "country", locationRole: "Country scope stated in entry" },
  spain: { name: "Spain", latitude: 39.3260685, longitude: -4.8379791, precision: "country", locationRole: "Country scope stated in entry" },
  scourmont_abbey: { name: "Scourmont Abbey, Belgium", latitude: 49.98162, longitude: 4.33809, precision: "exact", locationRole: "Named abbey stated in entry" },
  schwechat: { name: "Schwechat, Austria", latitude: 48.1411111, longitude: 16.4786111, precision: "city", locationRole: "City stated in entry" },
  spencer: { name: "Spencer, Massachusetts, United States", latitude: 42.2436316, longitude: -71.9934879, precision: "city", locationRole: "Town stated in entry" },
  stockholm: { name: "Stockholm, Sweden", latitude: 59.3251172, longitude: 18.0710935, precision: "city", locationRole: "City stated in entry" },
  st_gallen: { name: "St. Gallen, Switzerland", latitude: 47.425618, longitude: 9.3762397, precision: "city", locationRole: "City stated in entry" },
  spalt: { name: "Spalt, Germany", latitude: 49.1753302, longitude: 10.9254208, precision: "city", locationRole: "Town stated in entry" },
  stuttgart: { name: "Stuttgart, Germany", latitude: 48.7784485, longitude: 9.1800132, precision: "city", locationRole: "City stated in entry" },
  suez_canal: { name: "Suez Canal, Egypt", latitude: 30.6052767, longitude: 32.3331003, precision: "region", locationRole: "Named geographic feature stated in entry" },
  sundbyberg: { name: "Sundbyberg, Sweden", latitude: 59.3628802, longitude: 17.9681359, precision: "city", locationRole: "Municipality stated in entry" },
  south_africa: { name: "South Africa", latitude: -28.8166236, longitude: 24.991639, precision: "country", locationRole: "Country scope stated in entry" },
  stavanger: { name: "Stavanger, Norway", latitude: 58.9699675, longitude: 5.7318101, precision: "city", locationRole: "City stated in entry" },
  tallinn: { name: "Tallinn, Estonia", latitude: 59.437242, longitude: 24.7572693, precision: "city", locationRole: "City stated in entry" },
  trier: { name: "Trier, Germany", latitude: 49.7596208, longitude: 6.6441878, precision: "city", locationRole: "City stated in entry" },
  truchtlaching: { name: "Truchtlaching, Germany", latitude: 47.95954, longitude: 12.50097, precision: "city", locationRole: "Village stated in entry" },
  tacuba: { name: "Tacuba, Mexico City, Mexico", latitude: 19.4553604, longitude: -99.1907173, precision: "city", locationRole: "Named locality stated in entry" },
  trumpington: { name: "Trumpington, Cambridge, England", latitude: 52.172142, longitude: 0.1126099, precision: "city", locationRole: "Named locality stated in entry" },
  temecula: { name: "Temecula, California, United States", latitude: 33.494, longitude: -117.148, precision: "city", locationRole: "City stated in entry" },
  timmendorfer_strand: { name: "Timmendorfer Strand, Germany", latitude: 53.9981853, longitude: 10.7799016, precision: "city", locationRole: "Founding municipality supported by entry sources" },
  tokyo: { name: "Tokyo, Japan", latitude: 35.6764, longitude: 139.6500, precision: "city", locationRole: "City stated in entry" },
  tilburg: { name: "Tilburg, Netherlands", latitude: 51.5856185, longitude: 5.0660616, precision: "city", locationRole: "City stated in entry" },
  toledo: { name: "Toledo, Ohio, United States", latitude: 41.6529143, longitude: -83.5378173, precision: "city", locationRole: "City stated in entry" },
  tourpes: { name: "Tourpes, Belgium", latitude: 50.5723424, longitude: 3.6496516, precision: "city", locationRole: "Village stated in entry" },
  udine: { name: "Udine, Italy", latitude: 46.0634632, longitude: 13.2358377, precision: "city", locationRole: "City stated in entry" },
  united_states: { name: "United States", latitude: 39.7837304, longitude: -100.445882, precision: "country", locationRole: "Country scope stated in entry" },
  united_kingdom: { name: "United Kingdom", latitude: 54.7023545, longitude: -3.2765753, precision: "country", locationRole: "Country scope stated in entry" },
  uganda: { name: "Uganda", latitude: 1.5333554, longitude: 32.2166578, precision: "country", locationRole: "Country scope stated in entry" },
  vigevano: { name: "Vigevano, Italy", latitude: 45.3170942, longitude: 8.858603, precision: "city", locationRole: "City stated in entry" },
  vienna: {
    name: "Vienna, Austria",
    latitude: 48.2083537,
    longitude: 16.3725042,
    precision: "city",
    locationRole: "City stated in entry",
  },
  vail: { name: "Vail, Colorado, United States", latitude: 39.643, longitude: -106.355, precision: "city", locationRole: "Town stated in entry" },
  vilshofen: { name: "Vilshofen an der Donau, Germany", latitude: 48.6258041, longitude: 13.1643127, precision: "city", locationRole: "Town stated in entry" },
  waterbury: { name: "Waterbury, Vermont, United States", latitude: 44.3379214, longitude: -72.7563801, precision: "city", locationRole: "Town stated in entry" },
  watou: { name: "Watou, Belgium", latitude: 50.8585545, longitude: 2.6202796, precision: "city", locationRole: "Village stated in entry" },
  wellington: { name: "Wellington, New Zealand", latitude: -41.2887953, longitude: 174.7772114, precision: "city", locationRole: "City stated in entry" },
  westmalle_abbey: { name: "Westmalle Abbey, Belgium", latitude: 51.283833, longitude: 4.656017, precision: "exact", locationRole: "Named abbey stated in entry" },
  worms: { name: "Worms, Germany", latitude: 49.6319, longitude: 8.3653, precision: "city", locationRole: "City stated in entry" },
  warsaw: { name: "Warsaw, Poland", latitude: 52.2319581, longitude: 21.0067249, precision: "city", locationRole: "City stated in entry" },
  yakima: { name: "Yakima, Washington, United States", latitude: 46.601557, longitude: -120.510842, precision: "city", locationRole: "City or valley stated in entry" },
  zatec: { name: "Žatec, Czechia", latitude: 50.3274423, longitude: 13.545952, precision: "city", locationRole: "City stated in entry" },
  zundert: { name: "Zundert, Netherlands", latitude: 51.4858784, longitude: 4.6542458, precision: "city", locationRole: "Municipality stated in entry" },
  zimbabwe: { name: "Zimbabwe", latitude: -18.4554963, longitude: 29.7468414, precision: "country", locationRole: "Country scope stated in entry" },
  aphrodisias: { name: "Aphrodisias, Türkiye", latitude: 37.7087832, longitude: 28.7238131, precision: "exact", locationRole: "Named archaeological site stated in entry" },
  apalachicola: { name: "Apalachicola, Florida, United States", latitude: 29.7255084, longitude: -84.9827725, precision: "city", locationRole: "City stated in entry" },
  abydos: { name: "Abydos, Egypt", latitude: 26.1833333, longitude: 31.9166667, precision: "region", locationRole: "Named archaeological area stated in entry" },
  // Municipal reference points, checked December 28, 2026.
  // https://en.wikipedia.org/wiki/Pombia and https://en.wikipedia.org/wiki/Delft
  pombia: { name: "Pombia, Italy", latitude: 45.65, longitude: 8.633, precision: "city", locationRole: "Municipality of the archaeological find" },
  delft: { name: "Delft, Netherlands", latitude: 52.01167, longitude: 4.35917, precision: "city", locationRole: "City of the observation" },
  // https://en.wikipedia.org/wiki/Bobo-Dioulasso and https://en.wikipedia.org/wiki/Ouagadougou
  // These cities identify the centers of the two survey areas, which included nearby villages.
  bobo_dioulasso: { name: "Bobo-Dioulasso, Burkina Faso", latitude: 11.183, longitude: -4.283, precision: "city", locationRole: "City at the center of the survey area" },
  ouagadougou: { name: "Ouagadougou, Burkina Faso", latitude: 12.36861, longitude: -1.5275, precision: "city", locationRole: "City at the center of the survey area" },
} satisfies Record<string, MapPlace>;

/**
 * Assignments are supported by published entries or the explicitly identified
 * reviewed proposals below. Unpublished event UUIDs produce no markers.
 * Style and brand-name matches whose event location is different or unclear
 * are deliberately excluded.
 */
const MAP_LOCATION_ASSIGNMENTS: readonly MapLocationAssignment[] = [
  // Wheat beer history. City markers locate the subjects of the entries.
  { eventId: "ae58743c-16af-5043-b847-67e915751771", placeId: "hamburg", locationRole: "Port whose wheat beer Knaust compared with the beer of Stade" },
  { eventId: "ae58743c-16af-5043-b847-67e915751771", placeId: "goslar", locationRole: "Town whose wheat beer Knaust described alongside Hamburg beer" },
  { eventId: "c3f6ad06-83cb-5f80-8524-001a5af5f5bd", placeId: "austin_tx", locationRole: "City where Pierre Celis opened Celis Brewery" },
  { eventId: "d9dd1572-bee0-57e1-b15b-09db763fac53", placeId: "portland_me", locationRole: "City where Rob Tod opened Allagash with a single witbier" },
  { eventId: "d9dd1572-bee0-57e1-b15b-09db763fac53", placeId: "denver_co", locationRole: "City where Keith Villa brewed Bellyslide Wit at Coors Field" },
  { eventId: "652bd126-c215-53a2-b535-e71f11cc1ac9", placeId: "kelheim", locationRole: "Home of Schneider’s brewery and its Aventinus Eisbock" },
  { eventId: "ff5ffa34-da78-599a-a797-e4d55005db07", placeId: "wroclaw_pl", locationRole: "City where Browar Stu Mostów presented its interpretation of Schöps" },
  { eventId: "b006006b-73bf-5070-ac15-181d62a43b16", placeId: "munich", locationRole: "City studied in the 2023 hypothesis, not a confirmed site of hybridization" },
  { eventId: "de67d1a2-17d0-4863-848e-35f5ebe2221f", placeId: "narragansett_cranston" },
  // Wheat beer history. For historical works, distinguish production, provenance and publication.
  { eventId: "f48d3c01-f6bd-4e40-a529-e719b489d757", placeId: "grodzisk", locationRole: "Town whose brewing methods Schönfeld described in 1902" },
  { eventId: "2bc165b0-3737-4524-8b1c-de082e21df09", placeId: "grodzisk", locationRole: "Town where the restored brewery released Piwo z Grodziska in 2015" },
  { eventId: "78820264-dd56-445d-b8fa-36b397be0a3b", placeId: "kansas_city_missouri", locationRole: "City where Boulevard brewed Collaboration No. 2" },
  { eventId: "78820264-dd56-445d-b8fa-36b397be0a3b", placeId: "bend", locationRole: "City where Deschutes brewed Conflux No. 2" },
  { eventId: "04afcdda-247f-4d4b-9b07-77415cb61503", placeId: "sacramento" },
  { eventId: "6d3ca120-b055-45d4-a0dc-9f559ce052c2", placeId: "girsu" },
  { eventId: "5ec59922-6e8d-4bc6-9cad-25a95daa6591", placeId: "constantinople" },
  { eventId: "85849ab5-0d26-4983-b1ed-15a901c9d313", placeId: "france", locationRole: "French context of Aldebrandin’s guide to health, without a specific brewing site" },
  { eventId: "9c8ac2d4-980e-44e7-8ba5-31cc547e66bf", placeId: "leuven", locationRole: "City where brewers made the two wheat beers described by David Booth" },
  { eventId: "fd193105-ed75-4612-b63c-6fce677118d7", placeId: "hoegaarden", locationRole: "Village whose white beer trade Henri Codvelle described in 1909" },
  { eventId: "6bc84227-e2fc-4edb-927a-6af9e9bbc55d", placeId: "berlin", locationRole: "City where Stresemann studied the bottled beer trade" },
  { eventId: "fadc7853-db55-494f-8a27-b55e9a203a22", placeId: "freising", locationRole: "Home of the Weihenstephan brewing research program" },
  // Wheat beer in present-day Austria. Mattighofen belonged to Bavaria in 1607.
  { eventId: "7b09392d-e436-487e-9a0f-b40eeaa0e1fc", placeId: "mattighofen" },
  { eventId: "470d49c7-524c-4885-ae44-f6ea95dd6081", placeId: "salzburg" },
  { eventId: "09be009e-c26d-44e9-a782-68f7c890fe3f", placeId: "hallein" },
  // Bohemian wheat beer. Hájek’s account distinguishes Prague brewing from the Frankfurt imprint.
  { eventId: "e01997d9-a0a7-44a6-a1a5-c76b9945a5ee", placeId: "ceske_budejovice", locationRole: "City where the council and brewing townspeople agreed on wheat and barley beer rights" },
  { eventId: "48fe13c7-29e7-472b-8ee7-b21dc5e0cb1b", placeId: "prague", locationRole: "City whose brewing practices Hájek described" },
  { eventId: "48fe13c7-29e7-472b-8ee7-b21dc5e0cb1b", placeId: "frankfurt", locationRole: "City where Hájek’s Latin treatise on beer was published" },
  { eventId: "433a025e-2f28-4dd9-b9a0-fb0a29648320", placeId: "kutna_hora" },
  { eventId: "1c0bbe40-d2f9-4c69-91b5-4f49754fb2da", placeId: "nachod" },
  { eventId: "cfc47d7f-a3c6-4a71-b62f-6ce45fa84d33", placeId: "sierre" },
  // Weissbier history. Settlement references only. Au marks the bank’s new home in 2010.
  { eventId: "84208ade-5fe5-5d7a-b877-ad798fff61e7", placeId: "cham", locationRole: "Town where an innkeeper served Weissbier in 1480" },
  { eventId: "73d5ab45-62ef-5016-a3e0-fe8ed8af9d5e", placeId: "nabburg", locationRole: "Town that issued the opinion opposing wheat beer brewing" },
  { eventId: "818bf259-0ae5-5ea5-99f3-ae654acd2e23", placeId: "titting", locationRole: "Village where Gutmann brewed its first wheat beer at the castle brewery" },
  { eventId: "6234b050-c736-5dbb-925a-bacb018e4ad4", placeId: "haag_in_oberbayern", locationRole: "Town where Alois Unertl II brewed his first batch in a sausage kettle" },
  { eventId: "a7886b7e-6380-5bec-bbb0-985c81e31025", placeId: "munich", locationRole: "Home city of the Spaten-Franziskaner brewery" },
  { eventId: "a13b1d09-f9a1-51b8-a275-17188df74fff", placeId: "murnau_am_staffelsee", locationRole: "Town where Karg ended lager production to specialize in Weissbier" },
  { eventId: "1b48eea0-d054-5443-b813-b5bdd59f8f0b", placeId: "munich", locationRole: "Home city of Paulaner when it introduced Waitzinger Weiße" },
  { eventId: "bd76fe0f-ea66-51b1-84fd-4e499847876a", placeId: "bayreuth", locationRole: "Host city of Maisel’s Weissbierfest" },
  { eventId: "eee9f118-3324-5d8f-a46d-360009173aef", placeId: "au_in_der_hallertau", locationRole: "Town where the private yeast bank relocated in 2010" },
  { eventId: "10cac98c-7508-5b1e-9c46-4a6b8850b0e3", placeId: "erding", locationRole: "Home city of the brewery that issued the Weissbier guide" },
  { eventId: "9b95a3e5-ac1d-4d11-8c70-3a8eb9911db3", placeId: "budapest" },
  { eventId: "90b43982-2ae0-5207-bbd8-10dac4223087", placeId: "munich", locationRole: "City whose tax register records Hans Welser" },
  { eventId: "5faaf7d7-a2f9-5b97-91be-c3c876d2e07c", placeId: "burton", locationRole: "Town of the Wilson brewing business" },
  { eventId: "b64150a3-5794-59f7-9b2a-b2ba2c3fd987", placeId: "burton", locationRole: "Town where William Bass began brewing" },
  { eventId: "c0ac34fa-6886-5158-8fa6-a939150ead67", placeId: "london", locationRole: "City where the House of Commons received the report" },
  { eventId: "9b44bf6c-5650-53e6-9ca0-b6c2ebaae667", placeId: "munich", locationRole: "Birthplace of Gabriel Sedlmayr the Younger" },
  { eventId: "94ea242f-0571-576d-a843-42e3486bcff5", placeId: "copenhagen", locationRole: "Birthplace of J. C. Jacobsen" },
  { eventId: "de57ab0b-2add-5767-b827-60f30795962b", placeId: "munich", locationRole: "City of publication of Scharl’s manual" },
  { eventId: "656917a9-1ac4-5183-950d-2e780b8e2887", placeId: "munich", locationRole: "City of the measurement at Spaten" },
  { eventId: "abfeb666-82aa-5fc6-af97-0900c2ef4a41", placeId: "ribe", locationRole: "Birthplace of Emil Christian Hansen" },
  { eventId: "b7a60ead-8dbb-51bb-bb9e-5c8b57c26442", placeId: "philadelphia", locationRole: "City of the directory listings and lager advertisement" },
  { eventId: "17ba4263-7505-5f0d-902b-f279cdddc6fb", placeId: "munich", locationRole: "City of the Löwenbräu conversion" },
  { eventId: "3231ddce-4817-5bb8-83b2-96b95c4ca442", placeId: "cape_town", locationRole: "City where brewers sold tickey beer and sought relief" },
  { eventId: "24ae9e49-1d3c-57e7-a32b-4bfbe5023bdd", placeId: "london", locationRole: "City of the bank arranging the public offering" },
  { eventId: "091ab3b7-1f20-5ace-b5ee-22a35df17c81", placeId: "rome", locationRole: "City where J. C. Jacobsen died" },
  { eventId: "95a61b8c-7c51-52bc-a620-0e41f8ba7205", placeId: "feldafing", locationRole: "Place of death of Gabriel Sedlmayr the Younger" },
  { eventId: "bc9bbc6e-944f-50de-af0b-1b4d81487050", placeId: "london", locationRole: "City of the parliamentary debate" },
  { eventId: "547f6b5a-aa5d-523f-aa35-aa7a4a2fc2ed", placeId: "hornbaek", locationRole: "Place of death of Emil Christian Hansen" },
  { eventId: "933c3ae6-8fa6-53d8-a494-b5b574b864ce", placeId: "boston", locationRole: "City of the public debut of Samuel Adams Boston Lager" },
  { eventId: "939764eb-8027-4068-afd2-3e0109084951", placeId: "molndal" },
  { eventId: "c2de8d1e-a5e6-4ebb-8022-b5ea97f8595c", placeId: "herlev" },
  { eventId: "566f0c2b-33c0-48a4-92c1-9c2c18a03c3d", placeId: "braunschweig" },
  { eventId: "af3a2d74-b7c3-47c9-a8c3-fc415d1074f1", placeId: "chico", locationRole: "City where Sierra Nevada brewed its first batch" },
  { eventId: "1bc4006a-ffff-43de-bc51-10d09a946365", placeId: "riedenburg", locationRole: "Town where the brewery completed its conversion to organic production" },
  { eventId: "c2f3c08e-928c-4cbc-b48d-e0354c51a43c", placeId: "cornwall", locationRole: "Region where Verdant began near Falmouth" },
  { eventId: "d7625b4d-6534-4fa0-9441-efac6d091959", placeId: "berlin", locationRole: "Home city of BRLO, the brewery that supplied Air Berlin" },
  { eventId: "d207a532-2697-45c7-a1e6-270df0adbd81", placeId: "dublin", locationRole: "City of the Whiplash brewhouse in Ballyfermot" },
  { eventId: "b87924ff-43d1-4ae2-96b3-bda88dadde25", placeId: "chico", locationRole: "Home of Sierra Nevada’s California barrel program" },
  { eventId: "bc371897-2f10-49af-b11d-0abcf160070a", placeId: "riedenburg", locationRole: "Home town of the brewery behind the winning porter" },
  { eventId: "476be491-f981-474d-b3c4-4e0c0521374b", placeId: "lembeek" },
  { eventId: "2c07d11c-0cf4-4539-8022-048a20aa9da1", placeId: "grimstad" },
  { eventId: "c523e693-7757-45b0-87c2-49ee25d39a70", placeId: "breda" },
  { eventId: "3491a41a-522b-4a7b-b0b4-d0a0c3b4612c", placeId: "vaumort" },
  { eventId: "8cdbf395-2ed5-468a-9b72-5a2704ff3972", placeId: "groede" },
  { eventId: "6ce5b1d2-372a-45f0-8a03-d01395ed4c2e", placeId: "spalt", locationRole: "Town that took over and operated the former Lammsbrauerei" },
  { eventId: "7dddffb0-d5de-4864-9fd4-4972a5aa4793", placeId: "sulzbach_an_der_murr" },
  { eventId: "2cc4f6f2-4dc1-4070-9d68-bedde7d5ccea", placeId: "saint_gilles_brussels" },
  { eventId: "d7d0afe3-3efc-452a-885c-ef7b6f4b054b", placeId: "angouleme" },
  { eventId: "caac7340-8d5c-4782-bb1a-d687242f6bed", placeId: "schoenram" },
  { eventId: "2c4f7bcb-9519-4f5b-88e8-7acb9aa8c256", placeId: "bamberg", locationRole: "City of the Wunderburg brewery acquired by Elise Michel" },
  { eventId: "9e34094d-218f-41db-9faa-ec87ffd73ba1", placeId: "munich", locationRole: "City where Tilman Ludwig started Tilmans Biere" },
  { eventId: "561b6123-adc0-4b37-b5ef-f459404a1bd7", placeId: "kyiv" },
  { eventId: "95b2f9e4-dd30-4c12-99bb-0602fa71d4a1", placeId: "groningen" },
  { eventId: "7342e1f8-f14d-48f5-ace8-e3976461c235", placeId: "rio_de_janeiro" },
  { eventId: "301caebc-ecea-48bb-9498-1e62d5945cf0", placeId: "purcellville" },
  { eventId: "d1e97865-596d-4bec-95cf-a07fbeff9e30", placeId: "dania_beach" },
  { eventId: "9e72b284-128f-4ad7-8d62-514e4a272467", placeId: "caxias_do_sul" },
  { eventId: "dfac0fd7-245e-48dc-b73c-fdab3a00d0f2", placeId: "lisbon", locationRole: "City where Dois Corvos opened its Marvila taproom" },
  { eventId: "4b33f396-c445-451c-b6f2-90ca0d582168", placeId: "lisbon", locationRole: "City where Margaret Orlowski established A.M.O. Brewery" },
  { eventId: "d87d432e-20b0-4786-86fa-c34f531dd20e", placeId: "setubal" },
  { eventId: "fae6a324-d48f-4538-b4dc-6d8bf0aa130a", placeId: "zevenbergen" },
  { eventId: "1f4fc1fa-245e-4848-a7e1-e9df2f433d8e", placeId: "stavanger", locationRole: "City where Salikatt Bryggeri was founded in 2015" },
  { eventId: "3f4e4e7b-5a25-42ed-be7d-f90d2b9f3640", placeId: "brazil", locationRole: "Country of Abracerva, which held its 2020 election online" },
  { eventId: "13d87082-a30d-420e-afd1-187ef21fbb30", placeId: "tartu", locationRole: "City of the Pühaste brewery behind the Silver Series" },
  { eventId: "9df03796-1ee9-422b-a352-cfdc18372802", placeId: "bradford" },
  // Fixed UUIDs shared with the five-entry approved seasonal follow-up.
  { eventId: "572de776-7e71-4067-b4c5-cd2eb92e805e", placeId: "london", locationRole: "Publication city of Herrick’s Hesperides in 1648; city reference, not an origin site for wassailing" },
  { eventId: "4679db7c-625f-47db-afd2-4f2e36443e90", placeId: "london", locationRole: "Publication city of A Christmas Carol in 1843; city reference, not a fictional party location" },
  { eventId: "b16a25a1-466d-4977-a69e-1beb9097edf1", placeId: "zurich", locationRole: "City of Hürlimann’s original Samichlaus launch; not its later Austrian production site" },
  { eventId: "3d15ac1c-9b02-4d12-8202-97d589065875", placeId: "boston", locationRole: "Brewing city of Harpoon Winter Warmer at its 1988 introduction; city reference" },
  { eventId: "4008dcde-33ad-4eab-a8e4-aa3f6c75348a", placeId: "cleveland", locationRole: "City of Great Lakes Christmas Ale’s 1992 introduction; city reference, not a later production-facility pin" },
  // Fixed UUIDs shared with the six-entry seasonal-beer SQL proposal.
  { eventId: "aa6010a0-01fb-48b5-8e5a-e1a15f873376", placeId: "norway", locationRole: "Country reference for the western Norwegian Gulathing legal tradition; not an enactment site" },
  { eventId: "a5d0eb5a-1f5b-4b21-9c41-1c83dc42e7a9", placeId: "charleroi", locationRole: "City of the cafés advertising Christmas beer in 1896; city reference" },
  { eventId: "0e9f3037-dee0-4e84-9776-544a71993a70", placeId: "ludwigshafen", locationRole: "City of the Bürgerbräu brewery named in the Christmas Bock advertisement; city reference" },
  { eventId: "0538a37b-f3ab-465f-9b0e-983a964f35b1", placeId: "london", locationRole: "City reference for Young’s Ram Brewery in Wandsworth; not an exact brewery pin" },
  { eventId: "bf7bffb7-a45c-4f9c-9cf2-777fb4b84d99", placeId: "chico", locationRole: "Brewing city of Sierra Nevada Celebration’s 1981 introduction; city reference" },
  { eventId: "603c553a-7de8-4820-b0c9-19f1276f7a78", placeId: "denmark", locationRole: "Country scope of the coordinated J-dag Christmas beer release ritual" },
  // Lolev Beer: sql/lolev-beer/lolev-research.json documents the 2022 opening
  // in Lawrenceville. Reuse Pittsburgh's city reference, not an exact site pin.
  { eventId: "21ee7141-4fad-4d85-a7d1-67bf7007aef0", placeId: "pittsburgh", locationRole: "City where Lolev Beer opened its brewery and taproom on December 2, 2022; city reference" },
  // Fixed Het Anker proposal UUIDs; absent entries produce no markers.
  { eventId: "261b2567-5195-4e00-bf52-76431aca3a11", placeId: "mechelen", locationRole: "City of the brewery acquired by the Van Breedam family in 1872; city reference" },
  { eventId: "89e0bea5-399f-48c4-b14b-9e14861fc8ce", placeId: "mechelen", locationRole: "Brewing city of the 2002 Gouden Carolus Christmas revival; city reference" },
  // Fixed Lichtenhainer proposal UUIDs; absent entries produce no markers.
  // Jena locates the beer culture described in 1886, not an inferred laboratory.
  // The 2022 marker identifies the presentation locality, not the brewing site.
  { eventId: "18b15c3d-06fe-4a71-9d92-91e40cedc6d0", placeId: "jena", locationRole: "City whose Lichtenhainer drinking culture is described in the 1886 report; locality context, not an identified laboratory site" },
  { eventId: "7deac328-9a11-42d1-bf5d-2cb95db869e9", placeId: "woellnitz_jena", locationRole: "Wöllnitz district where Brauerei Ed. Barfuss Söhne stopped brewing in 1983; locality reference" },
  { eventId: "985eec8a-559f-4680-8b49-a7a59a815245", placeId: "woellnitz_jena", locationRole: "Wöllnitz district where Kai Michael Hoppe resumed Wöllnitzer Weißbier production at the Talschänke in 1997; locality reference" },
  { eventId: "6f3d0167-838b-41f2-8df4-9bf05614b2f3", placeId: "lichtenhain_jena", locationRole: "Lichtenhain district where Lichtenhainer Weisse was presented in April 2022; launch locality, not a production-site pin" },
  { eventId: "52f489a4-a792-4ea9-816f-e54a5f0fa596", placeId: "southampton_wool_house" },
  // Fixed Gravensteen proposal UUID; absent entries produce no marker.
  { eventId: "947cca8d-9e48-4a4b-b480-6fabf59919bf", placeId: "gravensteen" },
  // Fixed Jutta Knoll proposal UUID; the assignment stays dormant until the
  // reviewed entry exists. The competition location is distinct from Bonn.
  { eventId: "05effdd5-1369-435a-8b22-a38c98e2b633", placeId: "graefelfing" },
  // Fixed Elisa Raus proposal UUID; absent entries produce no marker.
  { eventId: "c0533c42-c991-4db0-b842-b23971694733", placeId: "rimini", locationRole: "City hosting the World Championship of Beer Sommeliers won by Elisa Raus" },
  // Fixed Dark Mild proposal UUID; the award was held at Olympia in London.
  // Reuse the host-city reference rather than an exact venue or brewery pin.
  { eventId: "4ee21aae-ce7b-4168-8e19-510030b8608c", placeId: "london", locationRole: "Host city of the 2000 Champion Beer of Britain award at Olympia; city reference" },
  // Fixed Scottish Ale proposal UUIDs; absent entries produce no markers.
  // Edinburgh and Traquair mark brewing origins, not canning/bottling sites.
  { eventId: "63dd4b32-65ac-49d8-9208-5f3ddfdcd542", placeId: "edinburgh", locationRole: "Brewing city of McEwan's Export at its 1975 national sales milestone; not a canning-site or sales-venue pin" },
  { eventId: "854961d0-4179-49a3-bf04-d49d735fb40e", placeId: "broughton_scottish_borders" },
  { eventId: "8e395f05-52b0-497c-971f-6dea5b90c400", placeId: "dunbar" },
  { eventId: "a256dccf-be7c-4486-815a-16f355bd94bc", placeId: "traquair", locationRole: "Brewing locality of Bear Ale at its first bottled release; the bottling site is not identified" },
  // Fixed Seoul Brewery proposal UUID; absent entries produce no marker.
  { eventId: "5110b055-c06c-4874-ac8e-d966d52576da", placeId: "seoul" },
  // Fixed Blackout proposal UUID; the absent event produces no marker.
  { eventId: "0755b205-7e68-49eb-bfe5-36028212284f", placeId: "cluj_napoca" },
  // Fixed Seven Island / Revenant proposal UUIDs; absent events add no markers.
  { eventId: "d0b2746b-894e-4693-b5cb-70b01d829668", placeId: "corfu_island" },
  { eventId: "06753210-e039-4951-ad87-dc79e8d1acbe", placeId: "lappeenranta" },
  // Bayreuther proposal: sql/bayreuther-bierbrauerei/bayreuther-research.json.
  // The brewery history and the municipal 1891 guide locate the original site
  // on the Herzog in Bayreuth. Reuse the city reference, not a modern plant pin.
  // The fixed UUID produces no marker while this proposed entry is absent.
  { eventId: "e76d8370-3184-4837-bd1e-5ca0dde292d3", placeId: "bayreuth", locationRole: "City where Hugo Bayerlein founded the brewery on the Herzog hill; city reference" },
  // Fixed DosKiwis proposal UUID; absent entries produce no marker.
  { eventId: "19314748-d768-43a8-b938-c9045fd37e69", placeId: "rupia" },
  // Fixed proposal UUIDs; absent entries produce no markers before publication.
  { eventId: "8ffb31fc-0a8d-466c-aef9-eeaa63fc329e", placeId: "bloomfield_ontario" },
  { eventId: "e4eaa4f0-6fea-414c-94bb-34e3e193afcd", placeId: "sao_paulo_state" },
  // Dunkles Weissbier: fixed UUID for this entry.
  // Erdinger's product and brewery histories establish Erding; reuse the city
  // reference. No marker appears while the proposed event is absent.
  { eventId: "323b33ca-f284-488e-9cb8-04df1118d3e3", placeId: "erding", locationRole: "City where Erdinger brews its dark wheat beer; city reference" },
  // Fixed UUID for this entry. No marker is
  // produced while this proposed event is absent from the supplied timeline.
  { eventId: "73679e34-a82d-4e3d-af23-fcfab762c836", placeId: "delaware" },
  // Orca Brau: fixed UUIDs for these entries. Sources establish
  // Nuremberg for the opening and expanded brewery; remote viewers are not
  // assigned locations. Reuse the city reference; absent events add no markers.
  { eventId: "549577ed-9c03-41af-992a-7009d09c33d2", placeId: "nuremberg", locationRole: "City where Orca Brau opened in 2017; city reference rather than an exact brewery site" },
  { eventId: "482e79a6-6d51-4801-9737-c059549e55ac", placeId: "nuremberg", locationRole: "City of the expanded brewery celebrated online; not the locations of remote participants" },
  // Eisbock history: fixed UUIDs match the entry draft and SQL proposal.
  // Glauber's title page locates publication in Amsterdam; no laboratory site
  // is inferred. Absent proposed events produce no markers.
  { eventId: "c7734c0a-6898-46c5-8e7a-87672a288dfb", placeId: "amsterdam", locationRole: "City of the 1660 publication describing beer concentration by freezing" },
  { eventId: "c0a5f0d2-1371-400b-ab61-7d6f2bf763d4", placeId: "niagara_falls_ontario", locationRole: "City of Niagara Falls Brewing Company's Eisbock production; locality reference" },
  { eventId: "282922dd-3128-42be-8579-290a6f18ed33", placeId: "gunzenhausen", locationRole: "Municipality whose Oberasbach district housed Schorschbräu's brewing operation" },
  // Fixed UUID for this entry; absent events add no marker.
  { eventId: "fd1eddca-7ea0-4144-bf9b-8fac0386ef2f", placeId: "neukirch_egnach" },
  // Fixed entry UUIDs; absent events produce no markers.
  { eventId: "93c60dbe-9122-4f8f-bfb3-53c4058618f6", placeId: "adelaide", locationRole: "City whose Norwood suburb was the site of Thomas Cooper’s first brewing business" },
  { eventId: "dea0efae-87a6-4cb4-97e1-b2b351a359d3", placeId: "adelaide", locationRole: "City whose Regency Park suburb hosted the official opening of Coopers’ new brewery" },
  // 978a3841-d37c-4edc-b4fa-5ec07d1e41c4: the online BJCP guidelines release
  // has no supported physical publication location; no map pin is assigned.
  // Fixed UUIDs match the twelve reviewed Belgian Beer World entries.
  // Historical location roles are specified per entry; absent events add no markers.
  { eventId: "a0b329c0-557c-44e5-b4ea-9fdce7abe360", placeId: "tournai" },
  { eventId: "94b1e116-a530-468e-a1ff-4f523fd14c2a", placeId: "london", locationRole: "Place of publication" },
  { eventId: "94b1e116-a530-468e-a1ff-4f523fd14c2a", placeId: "poperinge" },
  { eventId: "ec074672-a70d-4854-80c1-ba8677f864b2", placeId: "brussels_brewers_house" },
  { eventId: "1a2b4ae8-edf0-4c45-84fc-e0ea6499e494", placeId: "brussels", locationRole: "City whose central river and brewing neighborhoods were redeveloped" },
  { eventId: "8ac7bef9-049c-4dce-88b2-64da661f0b06", placeId: "hamont_achel", locationRole: "Municipality containing the Achelse Kluis; city reference, not a reconstructed exact 1917 equipment location" },
  { eventId: "9ac696ab-aa9b-4578-92bc-5fa821e02fb4", placeId: "brussels", locationRole: "Documented application to the Brussels brewers' guild; the legislation covered a wider annexed territory" },
  { eventId: "a470afca-90e3-461e-98a6-1e679f638c3d", placeId: "roeselare", locationRole: "Brewing family's business and political base" },
  { eventId: "a470afca-90e3-461e-98a6-1e679f638c3d", placeId: "brussels", locationRole: "Pierre Rodenbach's volunteer activity and the National Congress" },
  { eventId: "8d070d98-6a48-4b75-a637-f0727ecb2423", placeId: "aachen" },
  { eventId: "62fd544d-9240-4e6b-8787-7aa72be3b5b6", placeId: "england", locationRole: "Cultural and geographical setting of the English monastic teaching text; no exact composition site asserted" },
  { eventId: "c12d0cc4-1813-417f-87f1-9e4059657dcf", placeId: "magdeburg" },
  { eventId: "4decce8d-eccb-49dd-af5c-2f3e5291fed3", placeId: "nuremberg", locationRole: "Place of the 1543 publication; not the realm of a real ancient beer king" },
  { eventId: "b05bed74-14b1-42dc-a442-6213d2166414", placeId: "leuven", locationRole: "Documented research affiliation of the study's lead authors; the study was an international collaboration" },
  { eventId: "b05bed74-14b1-42dc-a442-6213d2166414", placeId: "ghent", locationRole: "Documented research affiliation of co-lead author Steven Maere and colleagues; not the geographic origin of all sampled yeast" },
  // Sahti recognition: fixed UUID shared with the reviewed SQL proposal.
  // Dormant until the reviewed event is present in the supplied timeline.
  { eventId: "d0f31b0b-6d8d-4dc9-af6a-09e76bdf5657", placeId: "krakow", locationRole: "City hosting the Kraft Roku 2023 final gala, where the award was announced" },
  // bf52c507-a0e0-464e-aa2f-633e045b8ef2: the BJCP release sources establish
  // no physical publication location; no map pin is assigned.
  // Fixed proposal UUIDs; absent events produce no markers.
  { eventId: "d21db5cc-04f8-4c80-883a-818a65cc1c12", placeId: "nuremberg" },
  { eventId: "09da8420-d19e-4ccc-bd4c-8ce8db0f342d", placeId: "lyonshall" },
  // Fixed UUIDs for these entries.
  // Roles distinguish cask launch, contract production, protected place and market.
  // Absent proposed events produce no markers. Existing Hobgoblin remains in Witney.
  { eventId: "38989cd1-5864-4784-8285-f16763b9e1b6", placeId: "newcastle_upon_tyne", locationRole: "City where Newcastle Brown Ale was developed and introduced" },
  { eventId: "a034971c-24fe-40a9-8fb6-ecdc015a011b", placeId: "sunderland", locationRole: "City of Vaux’s documented strengthening and renaming of Maxim Ale" },
  { eventId: "e66bea3a-2a68-4501-9114-3720dc3a4b91", placeId: "york", locationRole: "City of Riggwelter’s documented cask launch at The Maltings" },
  { eventId: "7282cf52-3fad-44a3-a982-fe2a4b2d4dd6", placeId: "stockport", locationRole: "City of the revived Double Maxim brand’s initial contract brewer" },
  { eventId: "6f4bbe31-d337-474b-bca3-7e10c1fd7369", placeId: "newcastle_upon_tyne", locationRole: "City named in the geographical indication whose cancellation was approved" },
  { eventId: "e0537ca6-d91b-4646-bf7a-d2e30ee57e34", placeId: "houghton_le_spring", locationRole: "Town where the new Double Maxim brewery opened in 2007" },
  { eventId: "368ba32d-f899-4e80-ad0a-2344d8a62a0c", placeId: "tadcaster", locationRole: "Home brewery of the Nut Brown Ale exported in cans" },
  { eventId: "368ba32d-f899-4e80-ad0a-2344d8a62a0c", placeId: "united_states", locationRole: "National market for the documented 2018 can introduction" },
  // Fixed UUIDs for these entries.
  // Proposed events produce no markers while absent from the supplied timeline.
  // Roles distinguish production, test markets, export destination, examination,
  // and the award-winning producer's home from the shipboard award ceremony.
  { eventId: "59426792-2511-4709-8f5c-f3eaddf0a7ff", placeId: "munich", locationRole: "City of Spaten's documented development of modern Munich Dunkel" },
  { eventId: "580b9eae-f3fd-43a9-b65b-683c4f6f5409", placeId: "aying", locationRole: "Brewery municipality of the anniversary Dunkel release" },
  { eventId: "06d1d023-92e1-45d0-95d8-cbc295d39f7b", placeId: "kilkenny", locationRole: "City of the Smithwick brewing business's historical origins" },
  { eventId: "a5114f18-a52f-430b-84d2-451c90cff4f0", placeId: "kilkenny", locationRole: "Brewing city of the modern Smithwick's keg-ale launch" },
  { eventId: "20cbfb1a-ee61-408d-aad3-4ea41adae3ef", placeId: "golden", locationRole: "Production brewery explicitly identified in the contemporary report" },
  { eventId: "20cbfb1a-ee61-408d-aad3-4ea41adae3ef", placeId: "wichita", locationRole: "Documented May 1981 test market" },
  { eventId: "20cbfb1a-ee61-408d-aad3-4ea41adae3ef", placeId: "colorado_springs", locationRole: "Documented May 1981 test market" },
  { eventId: "20cbfb1a-ee61-408d-aad3-4ea41adae3ef", placeId: "santa_barbara", locationRole: "Documented May 1981 test market" },
  { eventId: "20cbfb1a-ee61-408d-aad3-4ea41adae3ef", placeId: "monterey", locationRole: "Documented May 1981 test market" },
  { eventId: "a7075126-5385-4f4e-a9e5-4150bd2e362a", placeId: "germany", locationRole: "Destination market of the documented 1987 introduction" },
  { eventId: "a7075126-5385-4f4e-a9e5-4150bd2e362a", placeId: "kilkenny", locationRole: "Brewing town of the exported Irish ale" },
  { eventId: "5e584fe6-9890-45b1-96f8-ff34b82e4ba3", placeId: "carlow", locationRole: "Town of the original Goods Store brewery and first brewing" },
  { eventId: "ccd832d6-e3d0-4f6d-acb8-f80c51c30a26", placeId: "turku", locationRole: "University city of the dissertation's public examination and publication" },
  { eventId: "7279ed4f-7c47-4696-9678-907bc8167ccc", placeId: "lammi", locationRole: "Locality of Lammin Sahti's first official serving at the Pellavamarkkinat fair" },
  { eventId: "4f5b676f-dd05-44d1-9057-c32400571194", placeId: "lammi", locationRole: "Locality of the first national Sahti-brewing championship" },
  { eventId: "24b5eb70-eb19-45a9-a67a-b414427b7151", placeId: "lammi", locationRole: "Home locality of the award-winning Sahti producer; the award ceremony took place aboard Viking Grace" },
  // Fixed UUIDs for these entries.
  { eventId: "7782bc1a-cb22-4904-a1f5-01dc33466d18", placeId: "grand_rapids", locationRole: "Home city of Founders' Backwoods Bastard" },
  { eventId: "43923ad5-806b-40e6-9121-da5a02630c91", placeId: "paso_robles", locationRole: "City named in the bottled-release announcement" },
  { eventId: "c9434c23-8130-4319-9020-ca7b43b2b27d", placeId: "chimay", locationRole: "Municipality of Scourmont Abbey and Chimay's brewery" },
  { eventId: "8c2aa929-5950-45d9-9921-2e48e2446cd1", placeId: "berkel_enschot", locationRole: "Locality of Koningshoeven Abbey and its brewery" },
  { eventId: "b48e8ec7-0aa9-46db-ab5a-eb8fda89b035", placeId: "forchheim", locationRole: "Town of Annafest and the Kellerwald cellar district" },
  { eventId: "b3a776a3-8ba8-41ea-b149-7c49c0357f5c", placeId: "forchheim", locationRole: "Franconian Kellerbier tradition illustrated in the guidelines" },
  { eventId: "b3a776a3-8ba8-41ea-b149-7c49c0357f5c", placeId: "munich", locationRole: "Munich Helles tradition underlying pale Kellerbier" },
  { eventId: "656943d1-1132-4355-878f-be03bf3040af", placeId: "schierling", locationRole: "Brewery town of the Schierlinger Roggen revival" },
  { eventId: "ed129bae-8194-406c-a334-bc0520e3f22a", placeId: "arnhem", locationRole: "City of the national award ceremony" },
  { eventId: "ed129bae-8194-406c-a334-bc0520e3f22a", placeId: "oss", locationRole: "Home city of the winning brewery" },
  { eventId: "081061b8-39e6-4dc8-91fa-b5a1eeea7555", placeId: "bend", locationRole: "Home city of Deschutes and Black Butte Porter" },
  { eventId: "2e22a596-52e6-4a50-8e78-e745fc133e6c", placeId: "einbeck", locationRole: "Town where Einbecker began bottling Bock" },
  { eventId: "362cdbc5-b1f8-4895-a49d-58a5fd28c099", placeId: "santa_rosa", locationRole: "City of Russian River's original brewpub-era Younger releases" },
  { eventId: "c28465d4-2b1a-41b2-bba7-104115262ceb", placeId: "fraserburgh", locationRole: "Contemporaneous home town of BrewDog" },
  // Fixed UUIDs for these entries.
  // The 2011 Verzet project and Menno Olivier use country scope; Timber
  // uses its project home base. Captain Brew marks the brewery home city,
  // not the competition venue. Other points locate documented settlements.
  // Every assignment overrides its role. Absent proposed events add no markers.
  { eventId: "e9542f6d-52c8-43e3-aeaa-7e79b16250b4", placeId: "bruges", locationRole: "City where Leon Maes acquired the existing brewery" },
  { eventId: "26821bd5-9ad2-4a81-9622-8a661c7ac8f0", placeId: "bruges", locationRole: "City traversed by the brewery-to-bottling-plant beer pipeline" },
  { eventId: "795ced10-e7f2-45fe-864b-6efbe06e1b5c", placeId: "tartu", locationRole: "City where Pühaste opened its own brewery" },
  { eventId: "68744a89-45f2-4edf-9df0-e9b77868397c", placeId: "spain", locationRole: "Country of the new beer project; initial brewing premises are not established" },
  { eventId: "d56d6582-d8e2-46a9-baeb-797cef4eab69", placeId: "new_york_city", locationRole: "Project home base; this does not identify the first commercial brewing installation" },
  { eventId: "843d8402-ec11-4674-8b33-dbe5f5782661", placeId: "oss", locationRole: "City where the first large commercial batch was brewed at Maaslandbrouwerij" },
  { eventId: "5a19ec68-182f-4eaa-a303-e574240874aa", placeId: "oss", locationRole: "City where Muifel began brewing on its own equipment" },
  { eventId: "f1c36243-6671-4360-8d62-d1265aa6ef7a", placeId: "chicago", locationRole: "City where Revolution opened its Milwaukee Avenue brewpub" },
  { eventId: "3033279d-9098-4fe1-b2c7-f63bf7fe3a4f", placeId: "chicago", locationRole: "City where Revolution opened its Kedzie Avenue production brewery" },
  { eventId: "fbbb9209-9f7a-4d99-9ef8-ea89a0f51012", placeId: "huizingen", locationRole: "Village of the farm where Boerenerf established lambic maturation and blending" },
  { eventId: "f5272d23-d57a-4a72-ae31-3261d9bc4e73", placeId: "belgium", locationRole: "Country of the hands-on brewing project before its own Anzegem facility opened" },
  { eventId: "dba04823-2fb0-430c-a531-ee31c38c72ff", placeId: "anzegem", locationRole: "Town where ’t Verzet began operating its own brewery" },
  { eventId: "83e4eeb6-8591-4319-b143-091117c68fff", placeId: "melle_belgium", locationRole: "Town where Leon Huyghe acquired the existing brewery" },
  { eventId: "caef868d-1daa-4545-bf12-64d344e34752", placeId: "melle_belgium", locationRole: "Town where Delirium Tremens was first brewed at Huyghe" },
  // Delirium Christmas: Huyghe's 2000 chronology; city reference, not an exact
  // brewery-building pin. Dormant until the reviewed event is supplied.
  { eventId: "6ae5636f-5c4e-4bbb-bc5b-0a70e02388a2", placeId: "melle_belgium", locationRole: "Town where Huyghe introduced and brewed Delirium Christmas" },
  { eventId: "be050728-4b0e-45d3-8dd0-a2ec79895c58", placeId: "reckendorf", locationRole: "Town where Georg Dirauf leased the brewery and inn" },
  { eventId: "c15c65c1-820c-4c8e-af88-fbd7d7e5917c", placeId: "merkendorf_memmelsdorf", locationRole: "Village where the Hummel family acquired its brewing property" },
  { eventId: "af2f914c-b820-4224-a980-9c52a066badf", placeId: "burgkunstadt", locationRole: "Town whose communal brewhouse supported the Günther brothers’ first brewing" },
  { eventId: "2de0e495-738a-413b-80d7-002af1f2ede9", placeId: "huppendorf", locationRole: "Village where the Grasser family took over brewing around 1750" },
  { eventId: "b6d67169-9c79-46ce-975c-f8ada550ca6d", placeId: "botany_sydney", locationRole: "Sydney suburb where One Drop opened its brewery and taproom" },
  { eventId: "82b83b9d-ceba-4409-829a-ad2fccd15735", placeId: "morris_plains", locationRole: "Town where Autodidact opened its brewery and taproom" },
  { eventId: "e9d69fac-f878-4506-8443-33c52b230d5f", placeId: "uberlandia", locationRole: "City where Cervejaria Benedith featured Captain Brew’s Tubarão Morfina in October 2015" },
  { eventId: "7008aa66-f868-45ac-a945-84aad5a928fb", placeId: "uberlandia", locationRole: "Home city of the medal-winning brewery; not the competition venue" },
  // Fixed UUIDs for these entries. The 1906 article's subject
  // and drinking community have distinct roles. The remaining milestones use
  // the documented brewery village/city. Absent proposed events add no markers.
  { eventId: "3aefdbac-0149-469d-b11b-0fa8cddde461", placeId: "bellegem" },
  { eventId: "966ea77b-0629-440b-8dff-4582e1e3324b", placeId: "oudenaarde", locationRole: "City whose beer and breweries are described in the article" },
  { eventId: "966ea77b-0629-440b-8dff-4582e1e3324b", placeId: "ghent" },
  { eventId: "8cddd968-852d-4abb-98c9-c9b6bc124eea", placeId: "oudenaarde", locationRole: "City of the Liefmans brewery and the Goudenband name change" },
  { eventId: "24620ca7-3397-4321-bf5f-8036f83b74d1", placeId: "oudenaarde", locationRole: "City where Merckx assumed leadership of Liefmans" },
  { eventId: "f20a4c4b-ddc5-4a29-a799-d39b0e351cee", placeId: "oudenaarde", locationRole: "City of the acquired Liefmans brewery operations" },
  // Fixed UUIDs for these entries. Sales/brewing origin and
  // exhibition/brewery town have distinct roles. Gordon uses Belgium's country
  // scope for registration and market; Traquair uses a settlement reference.
  // The proposed events produce no markers until present in the supplied data.
  { eventId: "6ccb136a-a192-4267-a699-d14e23cdbe2d", placeId: "london", locationRole: "City where William Younger’s Edinburgh ale was advertised and sold" },
  { eventId: "6ccb136a-a192-4267-a699-d14e23cdbe2d", placeId: "edinburgh", locationRole: "Brewing city of William Younger’s ale shipped to London" },
  { eventId: "66e2dae4-2d9f-48d7-88b0-0eaad3566e22", placeId: "prestonpans", locationRole: "Town where Fowler brewed the Twelve Guinea Ale examined in the report" },
  { eventId: "66e2dae4-2d9f-48d7-88b0-0eaad3566e22", placeId: "london", locationRole: "City of the Great International Exhibition whose beers The Lancet examined" },
  { eventId: "9eba1c83-21e3-4052-9f66-44677c26dd2b", placeId: "belgium", locationRole: "Country of the Gordon brand’s registration and intended beer market" },
  { eventId: "713ac201-fb3d-4e45-a668-5467493a750b", placeId: "traquair" },
  // Fixed UUID for this entry. The 2017 agricultural
  // business registration precedes the 2020 brewing start. No marker is
  // produced while the proposed event is absent from the supplied timeline.
  { eventId: "41d55a6d-992a-4675-979b-4bad9e45a537", placeId: "rosignano_marittimo" },
  // Fixed UUIDs for these entries. These are the first brew at
  // Blaugies, the Fantôme founding, and Tank 7's commercial release. The existing
  // Tokyo and Noctem entries retain their existing assignments. Absent proposed
  // events produce no markers.
  { eventId: "2fa7cec4-6eda-452f-9096-6ed69069af59", placeId: "blaugies" },
  { eventId: "c01e55f7-b875-4490-90ea-739b36bb13f7", placeId: "soy_belgium" },
  { eventId: "8c13f767-50b4-4410-896e-2e5d7ebb84e2", placeId: "kansas_city_missouri" },
  // Fixed UUIDs for these entries. Lille is the subject
  // of Evans's account, not an inferred publication venue. The 2017 provision
  // uses France's country scope. Absent proposal events produce no markers.
  { eventId: "ccdb2fd3-9cf4-4fdd-b879-c383b6bc564b", placeId: "lille" },
  { eventId: "f09eaac3-2f5a-4df7-ab5e-bdeadd823a63", placeId: "jenlain" },
  { eventId: "87912592-2454-4e88-bae9-1531df6220a9", placeId: "saint_sylvestre_cappel" },
  { eventId: "c271db1a-d672-432f-b15b-aaf28a574f75", placeId: "france", locationRole: "National jurisdiction of the bière de garde labeling provision" },
  // Fixed UUIDs for these entries. The colonial
  // manuscript, modern pumpkin-ale revival, and Halloween promotion are
  // distinct milestones. Absent proposal events produce no markers.
  { eventId: "74b4896b-a84a-4b5b-a6ef-503848729eb9", placeId: "buckingham_county_virginia" },
  { eventId: "efd27956-bd68-4166-be4d-95a0a5edd90c", placeId: "hayward" },
  { eventId: "8969ac5d-8ebc-4865-87b0-7ba6181750b3", placeId: "witney" },
  // Fixed proposal UUID; no marker is produced while the event is absent.
  // The launch town is distinct from the later production brewery in Liverdun.
  { eventId: "fac13a75-bf17-49e8-b4a2-4f8bbdafe68a", placeId: "chatel_saint_germain" },
  // Fixed UUID: sql/blackwatch-ipa/blackwatch-ipa-proposal.sql. Dormant until the approved
  // Blackwatch entry is present in the supplied timeline data.
  { eventId: "5bc5d51c-2022-4303-90fb-2fc5e9b3cfbd", placeId: "burlington_vermont" },
  // Food-pairing entries. Ogilvy's agency
  // history establishes New York for the campaign; Louisiana's 2003 library
  // list records New York as the Ecco publication city. Jackson's article
  // appeared in a US newspaper; no writing-site pin is inferred. The study's
  // Italy marker represents its beer market and cuisine, not an unverified
  // testing venue. Reuse existing city/country reference points. Absent
  // proposal UUIDs produce no markers.
  { eventId: "abffe352-cc6c-4be1-919f-b3b0d27d0dd7", placeId: "new_york_city", locationRole: "City of the agency office responsible for the Guinness pairing campaign" },
  { eventId: "3bf14f06-4d24-4a73-a89e-41730dff1785", placeId: "united_states", locationRole: "Country where the Thanksgiving pairing article was published" },
  { eventId: "94741194-c1cb-4034-8574-125826635e2a", placeId: "new_york_city", locationRole: "Publication city of Ecco’s original edition of The Brewmaster’s Table" },
  { eventId: "8a3db2c3-0047-402e-a9e1-ff3d71a8cce8", placeId: "italy", locationRole: "Country of the beer market and cuisine examined in the pairing study" },
  // Fixed UUID for this entry. First sales in
  // The Hague are distinct from rented production elsewhere and the later
  // Binckhorst premises. Dormant while the proposed event is absent.
  { eventId: "2f72ca0d-43ea-4e5e-910a-66531148987f", placeId: "the_hague", locationRole: "City where KOMPAAN's first commercial beer went on sale" },
  // Fixed draft UUIDs for these entries.
  // Lieber Waldi's history and the October 13, 2020 Kölner Stadt-Anzeiger
  // report establish its Cologne origin; its rented Hürth brewhouse is a
  // separate location. Hofbräu's history establishes Munich's Alten Hof for
  // the 1589 founding, preceding the later Platzl brewery. Royal Swinkels and
  // contemporary reporting establish Haarlem for Uiltje's contract-brewing
  // origins. Hoppy Road's founder interview and Maxéville's municipal magazine
  // establish Maxéville for production in May 2017. City references only;
  // absent proposal IDs produce no markers.
  { eventId: "48a4bae7-fdd5-496f-8f73-5dd437c5eb40", placeId: "cologne", locationRole: "City where Lieber Waldi originated; commercial brewing used rented facilities in nearby Hürth" },
  { eventId: "77c516d8-db89-4076-b070-4bd550efb9a0", placeId: "munich", locationRole: "City of the Hofbräuhaus founding commission and original Alten Hof brewery" },
  { eventId: "3580f245-9944-402b-9c4d-a8f7da6ea1c6", placeId: "haarlem", locationRole: "City where Uiltje began as a contract-brewing venture" },
  { eventId: "65aa97a8-5cd6-4195-a300-025471f1090a", placeId: "maxeville", locationRole: "Town where Hoppy Road began commercial production in May 2017" },
  // Fixed UUIDs for these entries.
  // MGH's 1364 charter distinguishes Utrecht's tax jurisdiction from its issue
  // at Budweis. Meulemeester dates the Bruges guild's Carmelite agreement to
  // 1395; no disputed 1084 foundation pin is inferred. Roman's heritage record,
  // Bavaria's historical institution, Alken's municipal history, Poland's law,
  // KU Leuven's reporting, and Bruges's municipal accounts establish the other
  // locations. Country/settlement scope only; absent proposal IDs make no pins.
  { eventId: "1a1c615c-0483-4420-8f65-ed89390a57ff", placeId: "utrecht", locationRole: "City within the bishop’s jurisdiction where the hopped-beer tax applied" },
  { eventId: "1a1c615c-0483-4420-8f65-ed89390a57ff", placeId: "ceske_budejovice", locationRole: "City where Charles IV issued the tax charter" },
  { eventId: "9620bb7e-cb7d-4756-8323-8de80c854c4b", placeId: "bruges", locationRole: "City of the brewers’ guild and its Carmelite chapel agreement" },
  { eventId: "db9bfcaf-a262-41ab-a1f6-a8882dd03c42", placeId: "mater", locationRole: "Village of Joos Roman’s De Clocke enterprise and brewery" },
  { eventId: "74f7430a-34f9-4ab2-a432-c586b7d75cfe", placeId: "freising", locationRole: "City containing the Weihenstephan brewery transferred to Bavarian control" },
  { eventId: "71eeaa4e-210c-4918-b337-ccddd72383a7", placeId: "russia", locationRole: "Country imposing the import restriction while continuing to admit porter" },
  { eventId: "71eeaa4e-210c-4918-b337-ccddd72383a7", placeId: "burton", locationRole: "Town where Wilson and Allsopp offered ale diverted from the Russian market" },
  { eventId: "ab633c2a-beeb-41ad-b887-c149bd584b0c", placeId: "alken", locationRole: "Town where the brewery launched Cristal Pils" },
  { eventId: "7e0d730b-c6a5-4a14-9337-ce8212d7baba", placeId: "poland", locationRole: "Country whose nationalization law covered large breweries" },
  { eventId: "25fdeac6-cf6f-4155-af00-c879e0461bd2", placeId: "bruges", locationRole: "City where Paul Vanneste established De Gouden Boom" },
  { eventId: "bdbf2f49-69a9-431d-bce9-380dba8bfa03", placeId: "leuven", locationRole: "City where KU Leuven re-established its malting and brewing research center" },
  { eventId: "8b8db0b4-7c73-4e6e-b67e-6c9e734958ca", placeId: "bruges", locationRole: "City from which De Gouden Boom’s beer production departed" },
  { eventId: "8b8db0b4-7c73-4e6e-b67e-6c9e734958ca", placeId: "steenhuffel", locationRole: "Village to which production moved at Palm’s brewery" },
  // Fixed UUID for this entry.
  // Monk's Café's 2008 event archive and the Oxford Companion to Beer establish
  // Philadelphia as the host city. Reuse its city reference point for this
  // distributed celebration; dormant until the reviewed event is supplied.
  { eventId: "59bb2f61-3619-4458-8298-21c2a0262369", placeId: "philadelphia", locationRole: "Host city of the inaugural citywide beer week" },
  // Fixed UUIDs for these entries.
  // Bad Köstritz's municipal history and Köstritzer/Bitburger establish the
  // brewery town. The 2005 judgment and contemporary reporting establish
  // Neuzelle as the brewery town and Leipzig as the court city.
  // City reference points only; dormant until the proposed events exist.
  { eventId: "41030366-b113-423b-a6a9-d23d99ce39d6", placeId: "bad_koestritz", locationRole: "Town where commercial brewing and beer-selling rights were documented" },
  { eventId: "23b9aa58-d18f-4d03-8bb0-f6b7d816b475", placeId: "bad_koestritz", locationRole: "Town of the brewery transferred to public ownership" },
  { eventId: "6ec3d07d-e039-4a6d-b0a8-9cf4d1efbcd9", placeId: "bad_koestritz", locationRole: "Town of the brewery behind the nationwide Schwarzbier relaunch" },
  { eventId: "e7146e26-aff0-439d-96bd-51ed1bd9a11c", placeId: "neuzelle" },
  { eventId: "e7146e26-aff0-439d-96bd-51ed1bd9a11c", placeId: "leipzig", locationRole: "City of the Federal Administrative Court judgment" },
  // Fixed UUIDs for these entries.
  // Paulaner records and Munich's municipal history establish the Au and
  // Nockherberg milestones; Schneider's history and BJCP establish Munich
  // for Aventinus in 1907, before production moved to Kelheim. The DPMA
  // identifies Berlin as the Salvator trademark's registration jurisdiction.
  // Existing city reference points only; dormant until these events exist.
  { eventId: "a9c87fd5-3ba7-484f-a169-871daf352345", placeId: "munich", locationRole: "City of the documented Paulaner brewing and beer sales at Neudeck ob der Au" },
  { eventId: "d8a69e86-d5eb-4762-870a-fb3a2e283201", placeId: "munich", locationRole: "City of the monastery granted permission to serve its festival beer" },
  { eventId: "2bd3b6ab-84b0-4513-a801-b14a7ec3acb5", placeId: "munich", locationRole: "City where Salvator service moved to the Nockherberg festival venue" },
  { eventId: "7848dbc0-39d9-4555-b062-bb79a04b9ef6", placeId: "berlin", locationRole: "City of the Imperial Patent Office that registered the Salvator trademark" },
  { eventId: "9b5802fc-3287-4b18-9546-a70cc951849e", placeId: "munich", locationRole: "City of Schneider's brewery when Aventinus was introduced in 1907" },
  // Fixed UUIDs for these entries.
  // BMJ's 1870 table identifies the London sample outlet, not an invention
  // site. The remaining entry sources establish each historical brewery city.
  // Dormant until the corresponding proposed events are supplied to the map.
  { eventId: "7da8149f-5242-47ee-abfe-2ee53f955320", placeId: "london", locationRole: "City where the analyzed beer sample was obtained" },
  { eventId: "83278605-c447-4c75-8d18-65b2be869c3e", placeId: "sheffield" },
  { eventId: "cba73a8f-a4a1-4d1c-98db-47871c10e869", placeId: "dorchester" },
  { eventId: "08e16cae-a75c-4296-a594-402b511c880b", placeId: "san_francisco", locationRole: "City where Old Foghorn was first brewed" },
  { eventId: "faa23103-701b-4939-b854-20e04414f554", placeId: "chico", locationRole: "City where Bigfoot was introduced" },
  // Fixed UUID for this entry.
  // Dormant until the proposed event is supplied to the map builder.
  { eventId: "e2ae6534-fa48-4b5e-90ab-bba733ac3d6c", placeId: "pruem" },
  // Fixed UUID for this entry.
  // Dormant until the proposed event is supplied to the map builder.
  { eventId: "d1dd5116-41d1-462c-bdc1-7b9947bc6cc2", placeId: "oxford" },
  // Fixed UUIDs for these entries.
  // Utrecht's 1397 ordinance and the Menen municipal/scholarly histories
  // establish the cities. Dormant until the proposed events are supplied.
  { eventId: "9311b710-80b4-4c23-82b8-f946eaedfdb3", placeId: "utrecht" },
  { eventId: "2fa09077-213c-49a9-8cbe-d84a0c4ba9ea", placeId: "menen" },
  // Fixed UUID for this entry.
  // Eymold's Oktoberfest history and the EU application establish Munich.
  // City precision; dormant until the proposed event exists.
  { eventId: "d3718567-2b7c-4cad-a8c7-5fcb67eae41e", placeId: "munich", locationRole: "City that regulated beer service at its Oktoberfest" },
  // Fixed UUIDs for these entries.
  // Municipal ruling account and Augustiner chronology establish Munich;
  // city reference point only. Dormant until the reviewed events are supplied.
  { eventId: "a2f5b9bc-36ea-4118-8b7e-928f80d563e0", placeId: "munich", locationRole: "City of the court ruling and the festival whose brewery admission policy it upheld" },
  { eventId: "debac075-7a70-4f04-952b-417c8e6ad9db", placeId: "munich", locationRole: "City where Augustiner introduced its Wiesn-Edelstoff festival beer" },
  // Fixed UUIDs for these entries.
  // Dormant until the reviewed events exist; modern brewery addresses are not
  // substituted for the historical production, origin, or launch locations.
  { eventId: "7849aa7f-20a5-4165-8454-af67edf130a3", placeId: "dubrovnik", locationRole: "Home city of Niko Čučković and the Maskeron homebrewing project" },
  { eventId: "7849aa7f-20a5-4165-8454-af67edf130a3", placeId: "split", locationRole: "City where LAB brewed Maskeron's first commercial beer, Aloha" },
  { eventId: "31ebeddd-9b2c-453b-abf2-7845d2aa2b00", placeId: "zagreb", locationRole: "Business base of Pulfer at its founding in 2016" },
  { eventId: "31ebeddd-9b2c-453b-abf2-7845d2aa2b00", placeId: "kucan_marof", locationRole: "Settlement where Pulfer's beer was brewed in its founding year" },
  { eventId: "df8ac41f-f0bb-4f68-a5f9-8aa9ee246f62", placeId: "zagreb", locationRole: "City of Nova Runda APA's public launch at Tolkien's House" },
  { eventId: "df8ac41f-f0bb-4f68-a5f9-8aa9ee246f62", placeId: "kucan_marof", locationRole: "Settlement where Kahli brewed Nova Runda's first commercial beer" },
  { eventId: "77bb3ade-9523-4ba7-adc8-47a6d8db247f", placeId: "zagreb", locationRole: "City where Medvedgrad opened its original brewery and beer hall in 1994" },
  // Fixed UUIDs for these entries.
  // Dormant until the corresponding reviewed entries are supplied to the map.
  { eventId: "c9999fe1-a93c-497d-9423-168347b203f8", placeId: "neuhaus_windischeschenbach", locationRole: "Community granted brewing and serving rights in 1415" },
  { eventId: "d3be5918-faa1-461e-a97c-dfd0f253e29e", placeId: "upper_palatinate" },
  { eventId: "bd44f2f5-aaff-4557-82a2-266bd90e1e00", placeId: "neuhaus_windischeschenbach" },
  { eventId: "bd44f2f5-aaff-4557-82a2-266bd90e1e00", placeId: "windischeschenbach" },
  { eventId: "bd44f2f5-aaff-4557-82a2-266bd90e1e00", placeId: "falkenberg_oberpfalz" },
  { eventId: "bd44f2f5-aaff-4557-82a2-266bd90e1e00", placeId: "mitterteich" },
  { eventId: "bd44f2f5-aaff-4557-82a2-266bd90e1e00", placeId: "eslarn" },
  // Fixed UUIDs for these entries.
  // Dormant until the reviewed events are supplied to the map.
  { eventId: "30c2c88a-a0af-4ddb-9c92-61726dd04126", placeId: "gobekli_tepe" },
  { eventId: "f7b19453-1f7e-40ef-b149-bbf87de7afb5", placeId: "romrod", locationRole: "Town hosting the first Heimbrau Convention at Schloss Romrod" },
  // Bremen entries use fixed UUIDs.
  // Dormant until the corresponding reviewed events are supplied to the map.
  { eventId: "0c560802-d039-4324-85df-d6215d8ed955", placeId: "bremen", locationRole: "City where Haake established his brewery" },
  { eventId: "af2711cd-7dd3-4198-a018-4dac729cf215", placeId: "bremen", locationRole: "City where Beck & May was founded" },
  { eventId: "052dddfe-48d9-4d9c-874c-6cced052d10e", placeId: "bremen", locationRole: "City where innkeepers founded the original Union brewery" },
  { eventId: "26462755-821c-4dc7-ab40-bf1d3d9c76f7", placeId: "bremen", locationRole: "City where the Schüttinger brewpub opened" },
  { eventId: "ef157a5c-16c2-472d-8577-821502d9c6f9", placeId: "bremen", locationRole: "City where Schnoor Bräu was introduced as a house beer; not its contract brewing site" },
  { eventId: "f0ecf113-8d04-4020-8776-a0013a6d531f", placeId: "bremen", locationRole: "Home city of the Ahoi 69 venture; early contract production was near Paderborn" },
  { eventId: "416e2437-3334-453f-8e11-77b3000572a2", placeId: "bremen", locationRole: "City where brewing resumed at the historic Union brewery" },
  { eventId: "61437282-1c6d-481a-82ed-4c4f78564484", placeId: "bremen", locationRole: "City of Hopfenfänger’s first own brewery on the former Kellogg grounds" },
  // Commercial start in 2016, following Benjamin Wezel's first brewing in 2014.
  // Founder interview: Hochzeitsfieber, 2023, p. 30 (see SQL sources).
  // Dormant until this proposed event is present in the supplied timeline data.
  { eventId: "05d253b1-b069-43b7-ae8a-7d238df1a27b", placeId: "birenbach", locationRole: "Town of Eremita's brewing business" },
  // Baltic porter entries use fixed UUIDs.
  // These assignments remain dormant until the corresponding events are supplied.
  { eventId: "0e1cf876-c68e-4886-b594-547887334167", placeId: "zywiec" },
  { eventId: "bddf826a-5248-4560-b2eb-293445e6356a", placeId: "helsinki" },
  { eventId: "1df71d56-9c3b-4e35-8c68-30ad06813888", placeId: "russia" },
  { eventId: "77b797dc-ea74-47d7-901f-28b52165d664", placeId: "poland", locationRole: "Country of the first distributed pub celebration" },
  // 7c150f95-7d1b-4042-984e-3e702819118a: BJCP publication has no supported
  // physical publication location in the consulted guideline; no pin assigned.
  // Seven-brewery entries use fixed UUIDs.
  // Dormant until the matching reviewed events are imported and supplied.
  { eventId: "d7b75096-bc6a-4df0-a2b8-81d9c4df532d", placeId: "dordrecht" },
  // Early production at Kuehn Kunz Rosen in Mainz: craftbeer-shop.com/schwarze-rose.
  { eventId: "97a87262-6920-4f4c-9a0f-ef7ee5f22508", placeId: "mainz" },
  { eventId: "6a0e3325-727a-4e6b-bb8d-9155e468206c", placeId: "birenbach" },
  { eventId: "1fd26cc6-21c0-4e40-bf60-d4cf3b58883c", placeId: "schmelz" },
  { eventId: "95971b79-0e71-4b7c-ab20-a8f9a89ea696", placeId: "portugal" },
  // toughlove.pt and kraft-braeu.de/bierfestival/tough-love/ establish the later
  // brewery in Esmoriz, not the original homebrewing site. Retain Portugal above.
  { eventId: "95971b79-0e71-4b7c-ab20-a8f9a89ea696", placeId: "esmoriz" },
  { eventId: "8fead782-da2c-4ffe-add3-64b3f8f28ebf", placeId: "bingen_am_rhein" },
  { eventId: "21ae7432-4368-4ca3-81b0-92aac1aa0d28", placeId: "breukelen" },
  // Croatia entries use fixed UUIDs.
  // Assignments remain dormant until these events are present in the supplied data.
  { eventId: "c6f97e80-e344-4fc9-9c98-b69584b432eb", placeId: "osijek", locationRole: "City whose brewing is documented in the tax records" },
  { eventId: "99c474ca-6874-4977-9d49-ab0a74a1fdd2", placeId: "daruvar", locationRole: "Town where the brewery was founded" },
  { eventId: "cc8ccf03-7729-45d6-81e1-09ee160cdfd6", placeId: "karlovac", locationRole: "City where Vranyczany established the brewery" },
  { eventId: "3e178693-656f-46ab-9cb0-dd6a7ba6a04f", placeId: "osijek", locationRole: "City where Šeper founded the brewery" },
  { eventId: "f234c630-5c3c-4bfe-b847-9c6e14b431ad", placeId: "zagreb", locationRole: "City where the brewery company was founded" },
  { eventId: "ec06bb3f-4743-467f-95cb-737f827708e0", placeId: "zagreb", locationRole: "City where Zmajska launched its first beers" },
  { eventId: "e4b84784-c9b7-4552-8eb2-4554a53a2015", placeId: "zagreb", locationRole: "City where The Garden Brewery and taproom opened" },
  // Tap B and Hvar Brewing.
  // Dormant until the corresponding approved events are present in supplied data.
  { eventId: "f5700d69-3bd2-4623-be6c-9abd05385e94", placeId: "split" },
  { eventId: "3cb71caa-3bfd-4345-9d80-381527118fcb", placeId: "hvar" },
  // Slovenia.
  // Assignments activate only when the matching manually imported events are supplied.
  { eventId: "e5a21214-2ff3-47b5-a978-8da7c44ab85a", placeId: "senozece", locationRole: "Settlement where the brewery began operating" },
  { eventId: "9441d930-2db3-4ea3-a5c2-7ebfdab10349", placeId: "lasko", locationRole: "Town where Geyer began brewing" },
  { eventId: "a2d7ae39-1660-42ff-8263-4d938ca8f2ae", placeId: "ljubljana", locationRole: "City where the Kosler brewery was founded" },
  { eventId: "b59ae14d-370c-4366-996b-2cfda918c204", placeId: "zalec", locationRole: "Town of the documented 1876 hop planting in the Lower Savinja Valley" },
  { eventId: "c25fd91f-77d7-423a-ab7a-8d556ab267d8", placeId: "zalec", locationRole: "Town where the hop and brewing research institute was established" },
  { eventId: "40d977f8-3eec-4f7e-b24e-6fef6314e73a", placeId: "ajdovscina", locationRole: "Town of Pelicon’s brewery and beer launch" },
  // Reviewed modern brewery technology batch.
  // These assignments appear only when the matching manually approved events are supplied.
  { eventId: "8940c34b-36f2-47de-8a71-b756769d478b", placeId: "denmark", locationRole: "Country of equipment manufacturer; first installation site is not established" },
  { eventId: "90a0d491-a4cb-4996-bed6-043b7dd1b93f", placeId: "s_hertogenbosch", locationRole: "City of Heineken brewhouse installation" },
  { eventId: "3b33597c-1f32-4dcb-8783-8f84b1821571", placeId: "germany", locationRole: "Country of equipment manufacturer; customer and installation site are not established" },
  { eventId: "ef9375a2-1f88-4e1f-9cae-b310da867646", placeId: "japan", locationRole: "Country containing the three documented Asahi installations" },
  { eventId: "1cd871dd-91e5-4a36-9dab-4b25ed03e4ab", placeId: "seattle", locationRole: "City of Rainier Brewery’s unitank development" },
  { eventId: "db044422-0cf2-4cd7-abac-cc7c093a127a", placeId: "zatec", locationRole: "City of the hop-processing line at Chmelařské náměstí" },
  { eventId: "8cba964a-f1b1-4e8e-85e7-241cfcd4abc7", placeId: "boras", locationRole: "City of the documented Sandwalls application" },
  { eventId: "349d595e-7b3d-4df9-9b64-c474ea18736c", placeId: "australia", locationRole: "Country of Carlton and United’s commercial extraction plant; precise site is not established" },
  { eventId: "851cb77b-3a24-43bb-9c56-dc813ba0652b", placeId: "germany", locationRole: "Country of automation supplier; no first customer installation is asserted" },
  { eventId: "316dca4a-6c53-4488-a2ee-a3a49f177bc2", placeId: "germany", locationRole: "Country of filler manufacturer; first brewery customer is not established" },
  { eventId: "3eb25c66-13ce-4858-933b-180f75d215fa", placeId: "germany" },
  { eventId: "3acec2ea-0d3e-4bfb-adb5-78408bfff44a", placeId: "germany" },
  { eventId: "0ec40723-4540-4e7b-bb87-c7c98f966ebd", placeId: "munich" },
  { eventId: "5ba0ec95-861e-47c3-8334-36f3f2755e71", placeId: "munich" },
  { eventId: "28b5815a-d523-42e7-a829-b04d7bf46ea8", placeId: "germany" },
  { eventId: "4b7257fa-25cf-4fb2-95c7-57c58d78bd6e", placeId: "germany" },
  { eventId: "4ef65a2b-3d91-4c87-b026-7189e54ca631", placeId: "bavaria" },
  { eventId: "80a420de-63c7-4295-8d36-7cf03bd37c13", placeId: "pittsburgh" },
  { eventId: "fd220295-727b-464d-9db0-7952901ae44d", placeId: "munich" },
  { eventId: "ad49cb4b-feb4-461c-a2da-184461c2854f", placeId: "munich" },
  { eventId: "4d069020-b7df-48ca-a60e-e7f0c121074d", placeId: "munich" },
  { eventId: "5f0294c1-7c14-4ad4-a5db-30a61f83369f", placeId: "vienna" },
  { eventId: "3f27a8c1-6e54-4b39-91fd-2a7c8e05d643", placeId: "bavaria" },
  { eventId: "d9d5c688-a620-420b-b038-6a7aa77b1f5b", placeId: "munich" },
  { eventId: "3ed9d2db-66c6-4ebe-b38b-bcf80ee8973d", placeId: "bavaria" },
  { eventId: "13fa86be-a596-4b52-b2a5-275669607ef0", placeId: "pittsburgh" },
  { eventId: "c7d3b01e-0fa8-4098-a5a7-2c602b685c77", placeId: "munich" },
  { eventId: "fde72429-5ac2-4eb4-9571-7d2d9bf5a39b", placeId: "munich" },
  { eventId: "8e54db36-fef0-4984-920d-926983ac1b80", placeId: "munich" },
  { eventId: "40389f2e-af98-4d05-adc9-4e5e8c3cd7b1", placeId: "bavaria" },
  { eventId: "fa916d67-995d-4d95-ab0d-ea5630de9371", placeId: "munich" },
  { eventId: "6ad45ce1-f9df-4d30-a1d5-43ada7d4db3b", placeId: "bavaria" },
  { eventId: "2fdb1cf0-c9d7-4568-8e31-93bed1db0d86", placeId: "munich" },
  { eventId: "2cb540fd-25c3-47df-8838-e79f68f5b8c3", placeId: "bavaria" },
  // Rupprecht and Liebhart identify
  // the Duchy of Bavaria as the jurisdiction. Reuse the regional locator.
  { eventId: "be2d2c28-eee8-4469-8f81-5e0be984140d", placeId: "bavaria", locationRole: "Regional locator for the Duchy of Bavaria's brewing regulation" },
  { eventId: "fc252325-4204-4381-b718-234fa91110dc", placeId: "bavaria" },
  { eventId: "6d12c65d-39a4-4ba6-a528-0e43c2496e37", placeId: "munich" },
  { eventId: "57f75266-58be-4629-b5f8-082be730255d", placeId: "south_africa" },
  { eventId: "b3a7c7f2-8219-432c-9497-5e6ce4dd71f4", placeId: "linz" },
  { eventId: "77984390-259e-431a-a542-22f9a78243fa", placeId: "lubeck" },
  { eventId: "ce3f9fce-1095-48a4-892b-6f5a1cc724af", placeId: "berlin" },
  { eventId: "7c0f9530-f0b0-491d-8646-8906ad308e53", placeId: "trier" },
  { eventId: "e6f18966-1390-4cf9-a778-4a21184b67ac", placeId: "warsaw" },
  { eventId: "2cb7ca14-e898-42f6-9f6c-33172cf7fc9c", placeId: "saint_flavie" },
  { eventId: "7c99e0ce-21d0-4534-8e80-6a33b1a2cf12", placeId: "bamberg" },
  { eventId: "8c41bcb6-2412-4621-96bc-f87144ec93a8", placeId: "gatineau" },
  { eventId: "c86402c7-d390-452e-a40c-dd4f53f30d19", placeId: "berlin" },
  { eventId: "e3e40f05-8732-4a18-a757-0ec8d9571373", placeId: "quebec_city" },
  { eventId: "457c9fa0-b066-42cb-b27f-dc8d668ab50a", placeId: "montreal" },
  { eventId: "972e5e39-c9b6-406a-ab83-67b6edd85cd1", placeId: "middelburg" },
  { eventId: "9a2b0fbb-cff5-43f6-bad0-3ac7070d2f8b", placeId: "campodarsego" },
  { eventId: "f6e58d2c-86be-4e83-a7fb-38a610cfc8d3", placeId: "formello" },
  { eventId: "0bd0146b-574d-43dd-ac38-76cc4f6e5070", placeId: "trier" },
  { eventId: "dba7d46d-3876-4c36-b608-a59884e8e198", placeId: "ceske_budejovice" },
  { eventId: "5de83ccb-eac1-46f7-865b-c4fa59080803", placeId: "berlin" },
  { eventId: "7083758f-44e6-4bd3-b47c-a7e38d1f7fee", placeId: "leipzig" },
  { eventId: "b4b47b50-2bdb-439b-8a37-4098b2d16246", placeId: "hannover" },
  { eventId: "dbf90a34-f8e1-4b93-b240-52bd946c274d", placeId: "brooklyn" },
  { eventId: "a8d57d86-37cf-42a5-b32c-0633850861c9", placeId: "united_states" },
  { eventId: "73870c76-6af3-45b0-8d98-1600e7e7c836", placeId: "saint_louis" },
  { eventId: "84dbe143-eaa5-4645-b72d-6b280f280bd1", placeId: "tallinn" },
  { eventId: "b3ca0651-c622-4ea6-b719-bde4080f90e2", placeId: "gothenburg" },
  { eventId: "2b78a167-65c7-4ad1-85c7-67163ebc87fd", placeId: "rome" },
  { eventId: "019dbb58-5d50-46e1-a880-074c73e834fb", placeId: "broumy" },
  { eventId: "d4f6a2b1-8c73-4e5a-9f20-6b7d1c3e8a45", placeId: "fraserburgh" },
  { eventId: "38a50924-4fd1-4e0c-9233-a2e7cb85974e", placeId: "akron" },
  { eventId: "4a802aa5-f09d-4bc4-9349-dd79e7b7291f", placeId: "stavanger" },
  { eventId: "8b0ef2d2-38b7-49e6-b954-99a35bea214d", placeId: "trier" },
  { eventId: "868f7fba-487c-4ac4-8dbd-d48c30ae8e31", placeId: "brussels" },
  { eventId: "7823cf6a-2edd-4a64-827a-19f7b03eb26b", placeId: "korbel" },
  { eventId: "af607e05-c072-4b9b-8b98-4d8d44c337da", placeId: "piozzo" },
  { eventId: "1d10b6c3-cd7e-4c5b-83ff-988701983fb3", placeId: "lurago_marinone" },
  { eventId: "4bc4ad5e-f0eb-47cc-8e24-5d5d5cf7a280", placeId: "milan" },
  { eventId: "4a60d552-067e-4b36-94a3-54d37887092e", placeId: "haarlem" },
  { eventId: "f896139b-da68-4378-b140-2428688aafaa", placeId: "montreal" },
  { eventId: "c4fb77be-e631-43fc-b6c8-72bd985a4bf4", placeId: "goslar" },
  { eventId: "e4cf71f5-d58f-48a0-9942-c2871e8b9f63", placeId: "sarajevo" },
  { eventId: "f7f85dd1-ecb6-466c-9a92-4eefcc84bb76", placeId: "humpolec" },
  { eventId: "d529e13d-b05a-407f-a507-7ab2c1246089", placeId: "trier" },
  { eventId: "c963164d-7195-40f8-a9f1-a2cdd071f798", placeId: "portland" },
  { eventId: "261b2b72-ec4c-40ba-8aa7-2f0761ed6086", placeId: "trier" },
  { eventId: "f3b35af8-e0f8-42cb-8079-d27f9270c66e", placeId: "leipzig" },
  { eventId: "1c2c37a7-d3e9-4e60-bd46-89d8bb6f8980", placeId: "brussels" },
  { eventId: "9fbf274f-2f61-477e-8afd-61bd8b8fa3b7", placeId: "berlin" },
  { eventId: "8ebe4a2f-9c26-4681-9fa8-da057d31b552", placeId: "yakima" },
  { eventId: "9e03504d-7789-4904-b3d3-7c420313971f", placeId: "leipzig" },
  { eventId: "7cd6ebfe-0c68-43f7-a8a4-cc7a842f71e1", placeId: "durban" },
  { eventId: "6c5b843e-2dc0-4c47-b090-87f4a4ad1f62", placeId: "hoegaarden" },
  { eventId: "19021c05-8920-4d10-a0fa-c79997ee9fea", placeId: "lagos" },
  { eventId: "82d91858-a35d-4f14-96a7-b36643d9a0f5", placeId: "leipzig" },
  { eventId: "ed127863-c258-421b-94ff-8ed4a79d39f5", placeId: "yakima" },
  { eventId: "b35a9755-ff04-4b59-a67d-95a5af671836", placeId: "london" },
  { eventId: "ee020b64-5011-4ecb-be50-bf59d513d000", placeId: "united_states" },
  { eventId: "5f7f8140-8361-4358-870f-0b8e36244230", placeId: "durban" },
  { eventId: "b99c09cc-22c8-4e42-9940-a59cb8374184", placeId: "leuven" },
  { eventId: "e5e7b43d-29d8-4b32-9f54-4873d28dd1e4", placeId: "hull" },
  { eventId: "cc56c125-66f3-4f66-a5ac-ec2820e3d37a", placeId: "nairobi" },
  { eventId: "bb23a18a-e240-4a8a-a22e-a8c4186bf7fc", placeId: "addis_ababa" },
  { eventId: "2209edb0-6bdc-40fe-9acc-d62c0170b21a", placeId: "united_states" },
  { eventId: "1b0b4f72-823c-4940-a3b5-97051113d0e6", placeId: "hannover" },
  { eventId: "171dbe67-9d39-4fbf-a382-a839017ce276", placeId: "trier" },
  { eventId: "85b3e4a2-3b4b-4f0b-83f5-92ad75d3786e", placeId: "rome" },
  { eventId: "8086a668-b68b-491d-9a21-f673644f938d", placeId: "qingdao" },
  { eventId: "f36b23dc-1dc3-4b9d-92c8-6b4ed2d4cdb3", placeId: "brussels" },
  { eventId: "e3710307-70e2-4b6b-966b-4b22ede9a8e0", placeId: "manila" },
  { eventId: "eb6317d0-26cd-4b56-b127-32ebee706835", placeId: "trier" },
  { eventId: "c1ce64af-6429-48a5-b55b-52feddc86e04", placeId: "baltimore" },
  { eventId: "99d6f9ac-a9c0-40cd-845c-8a572f3ca72f", placeId: "bamberg" },
  { eventId: "f82342a4-76d9-44d8-b3dd-8908f974ed51", placeId: "homburg" },
  { eventId: "7eea4fb6-201e-421a-ba4f-82d11e5c15cb", placeId: "trier" },
  { eventId: "1a2fae05-2953-48ba-96cd-87055a0420db", placeId: "prague" },
  { eventId: "53c1f1b7-b26b-4dd2-8985-2fb38a5c3271", placeId: "chicago" },
  { eventId: "034633f4-cb25-482b-b440-85f28630a955", placeId: "beersel" },
  { eventId: "d4f7e95f-8a4f-42b9-a2e7-fec82dd15b34", placeId: "udine" },
  { eventId: "66b88c6e-c6b0-41d1-9230-2f49bc12a802", placeId: "lorrach" },
  { eventId: "6b2cdb35-d93f-4518-81df-04a7710876be", placeId: "dusseldorf" },
  { eventId: "87f47511-7f11-4838-85e5-eccfbfe94e87", placeId: "dusseldorf" },
  { eventId: "fca26a1f-c2a0-4af8-b4f7-71d2db0b2cf9", placeId: "vigevano" },
  { eventId: "58455af0-bde3-4e68-a834-5eeae8354b9c", placeId: "pilsen" },
  { eventId: "5df60cd8-14b2-42e3-a1f5-a7088c20a72c", placeId: "pilsen" },
  { eventId: "a170d1e4-2efd-4d72-839d-7ee2f8ae12a3", placeId: "pilsen" },
  { eventId: "b61e722d-e83e-4739-a9e4-59450adf1045", placeId: "london" },
  { eventId: "c1784edc-c7e2-49dd-b427-288197eef829", placeId: "england" },
  { eventId: "b8b5f8d5-3f7d-41a3-a9b9-8b1bb4d4d8d6", placeId: "burton" },
  { eventId: "116c602f-9cfc-4e59-971d-55f392bf3c57", placeId: "pottsville" },
  { eventId: "2db11ac3-925e-4316-9e56-4bf7f4d5370c", placeId: "roeselare" },
  { eventId: "cbf857ff-f79e-463c-acb4-4908772c5ef1", placeId: "monticello" },
  { eventId: "4251f518-0277-45d8-af09-578634e5ec42", placeId: "new_south_wales" },
  { eventId: "e9732758-c7e4-4e11-9770-853fcb6a5db5", placeId: "brno" },
  { eventId: "32c27c18-0b2f-4ba4-8a5f-a930c2745ca1", placeId: "london" },
  { eventId: "1b8e19b9-c420-454e-aa0f-b79ffcf83ebc", placeId: "kelheim" },
  { eventId: "8b616ff2-acde-49ee-a90b-f8c72f417e24", placeId: "grodzisk" },
  { eventId: "ca0b5df9-dad4-4c76-985a-36f04a01e719", placeId: "bamberg" },
  { eventId: "7fcdb47f-a322-4f25-b8df-6a47d11f6cf1", placeId: "augsburg" },
  { eventId: "d36e0e89-637a-42c0-b6c1-2e909188f835", placeId: "einbeck" },
  { eventId: "0d143f36-5b42-4ff2-bf42-ea9f4f5d0d01", placeId: "einbeck" },
  { eventId: "a6d1b2e8-5c47-4f91-9d63-3e0a7b8c1245", placeId: "goslar" },
  { eventId: "4b03b87e-a087-4f40-a6df-541fcf56b51d", placeId: "ilsenburg" },
  { eventId: "4e43b51e-40f8-4464-9f28-ef856380d85c", placeId: "england" },
  { eventId: "c95ae2d3-9f58-46ce-8ce8-f99ab25d0a62", placeId: "england" },
  { eventId: "73a0fd9d-6484-49b8-90b8-905e3513a068", placeId: "trier" },
  { eventId: "652ee827-42c9-48e9-8bf6-b0c782809a52", placeId: "trier" },
  { eventId: "0b6a7e33-3e60-42d4-9e60-f3bcb8cbe9a4", placeId: "portland" },
  { eventId: "81fceb12-7f40-4150-8373-6df87cfce465", placeId: "trier" },
  { eventId: "38914f0c-b243-4199-b07a-a5cbf22e937e", placeId: "montreal" },
  { eventId: "88c835e4-a910-45d0-beba-f88d29c0ac25", placeId: "england" },
  { eventId: "bb7388da-ca58-4f5e-aa81-fb2fedd7df39", placeId: "bavaria" },
  { eventId: "f3ac18a7-3b6a-4a96-93ac-5743a655861c", placeId: "bavaria" },
  { eventId: "1f4d72e5-57e1-4cd4-950c-94752d630e96", placeId: "portland" },
  { eventId: "668b0a5e-3ae2-4ef0-9251-883a08d3d7df", placeId: "augsburg" },
  { eventId: "d977010f-0576-46b8-9b64-4bc718904c96", placeId: "berlin" },
  { eventId: "7db2f6e9-b10d-4e8e-bae0-a6e45db6f634", placeId: "rome" },
  { eventId: "524c76c4-630d-410d-938d-968dc5008526", placeId: "berlin" },
  { eventId: "b9e95dc5-b819-4e3f-8a37-6b8f97da9c7e", placeId: "rome" },
  { eventId: "71c32c82-f9bb-44a8-a8cd-64b29ed71b44", placeId: "trier" },
  { eventId: "5068f901-d430-41e6-84b2-39dbb75be3cb", placeId: "bayreuth" },
  { eventId: "473a0a25-b9ca-40b3-8f83-3a0464856e01", placeId: "chicago" },
  { eventId: "bb7b0f2d-4a38-45f2-a670-72551c6a9770", placeId: "united_states" },
  { eventId: "b87e73bb-a951-4cb8-965a-d936840bbfb3", placeId: "beersel" },
  { eventId: "de51458f-45bc-4a99-96e4-33c1943bd01c", placeId: "germany" },
  { eventId: "7ad5dc25-0a9b-4caf-8c85-5bf09671504e", placeId: "beersel" },
  { eventId: "ae654f40-f5d0-4a5b-b5dc-bcc628e49f77", placeId: "bavaria" },
  { eventId: "b2fc04cc-3a5c-4662-a4ac-f8d9f7ff11c3", placeId: "korbel" },
  { eventId: "1e6c4167-dc5a-45c0-b215-4b95aa487e8e", placeId: "chicago" },
  { eventId: "79d5e0e4-afac-45d7-85b6-af7e27f49881", placeId: "chicago" },
  { eventId: "9ff97b60-6b5b-4415-8c4b-dc9b143ac501", placeId: "trier" },
  { eventId: "8db662bd-8f3e-48e3-acb7-0044a78a017c", placeId: "chicago" },
  { eventId: "bc7284a1-639d-4e56-978f-2d1530ca8b74", placeId: "portland" },
  { eventId: "9f6a7854-5e4d-4d95-9b1c-50f2e6c81f5a", placeId: "yakima" },
  { eventId: "2c1ec54e-1e6f-4af8-99de-49f5e9b15a24", placeId: "yakima" },
  { eventId: "80c6311c-8f76-4a4f-b4c2-81d424970dad", placeId: "beersel" },
  { eventId: "326b4931-3e87-442c-bc0e-dd0ce2b048dd", placeId: "london" },
  { eventId: "a6e62cad-0f95-4bb4-b16f-c2b80bb36325", placeId: "london" },
  { eventId: "9f19e25c-a815-4f32-b30f-468d7ee224cb", placeId: "corvallis" },
  { eventId: "cc5a1801-c227-42c3-b7b3-92a87a484952", placeId: "london" },
  { eventId: "1860ca10-d2cc-4982-b20c-337e3e2169bb", placeId: "portland" },
  { eventId: "d84f7a29-3c16-4e95-b702-8a641fc53d7e", placeId: "hoegaarden" },
  { eventId: "07c69ce8-dfad-494a-825a-2da5c071fe20", placeId: "pittsburgh" },
  { eventId: "7248c280-9045-4a29-8b3b-b2ec8572b0e6", placeId: "united_states" },
  { eventId: "f6361c2a-5247-44bc-94aa-5f430a75e1af", placeId: "bamberg" },
  { eventId: "64bc94a8-09c7-4551-9340-ce92eadbb26f", placeId: "bamberg" },
  { eventId: "7c5af3f0-8ae6-4aa1-ae3d-92e661b9c269", placeId: "united_states" },
  { eventId: "9b6c786c-fb4f-4e72-a0f6-564855e221e9", placeId: "chicago" },
  { eventId: "4f7b9f02-cf85-4aae-bc64-dbe78de83fe9", placeId: "united_states" },
  { eventId: "5db4b954-6b32-4877-bffd-28e29dfa6209", placeId: "chicago" },
  { eventId: "657788fa-66d6-49a2-8198-b7c586ef66f7", placeId: "united_states" },
  { eventId: "cf08021b-3df0-42d3-82c2-991ebd25d376", placeId: "united_states" },
  { eventId: "7421ebec-af88-4f36-bc1f-95843ae42fae", placeId: "london" },
  { eventId: "7cb9d83b-c31e-43d6-8c59-cb34af090cee", placeId: "leipzig" },
  { eventId: "0d12c63d-0306-4b1e-9b05-33df8f1e6f1c", placeId: "ceske_budejovice" },
  { eventId: "9499086b-e80a-49bf-8787-7ce0fd093ad1", placeId: "munich" },
  { eventId: "d6542415-9143-4270-b89b-281e05e94638", placeId: "baltimore" },
  { eventId: "06b7682a-72c2-4b38-82cc-cedbb86a8082", placeId: "london" },
  { eventId: "cc970674-58e4-49db-beb3-b1a51bdd744d", placeId: "beersel" },
  { eventId: "23d29e97-7ec7-4f99-8887-b74c97287354", placeId: "aying", locationRole: "Village where Johann Liebhard first served his brewery's beer" },
  { eventId: "4d811f75-c1f9-4355-b7ad-0cc42d1e2a73", placeId: "bamberg" },
  { eventId: "8314e97f-a370-4f26-b732-c7be8994187a", placeId: "england" },
  { eventId: "7a57d3ad-8288-45b1-9ed1-c716f3c29792", placeId: "munich" },
  { eventId: "e5a3e6b1-4982-4a3b-94ff-0e91be4cc017", placeId: "united_states" },
  { eventId: "75f744f8-353f-483c-9b09-3ce3b083b9f8", placeId: "united_states" },
  { eventId: "6ac7166d-b84f-4f99-b601-5a30ad5d3d2b", placeId: "bamberg" },
  { eventId: "c8e15905-4f82-4a99-b8b8-e9b8db8a7f21", placeId: "rome" },
  { eventId: "12a49495-f19d-4531-a29e-731b465ab2c4", placeId: "dusseldorf" },
  { eventId: "45989067-23cd-4817-ab67-05d94f5835df", placeId: "chicago" },
  { eventId: "4d927321-2d3f-4e72-86f1-613a94015c35", placeId: "london" },
  { eventId: "da00d33c-60dc-491f-ab29-b4a8d5752310", placeId: "london" },
  { eventId: "95733e20-eefc-47f6-a170-2b1ab4b97790", placeId: "london" },
  { eventId: "1c650d85-7d10-4e17-a7af-76a7a8c4556e", placeId: "prague" },
  { eventId: "f38bc8c6-fd68-4c37-9392-59939f2617c1", placeId: "pilsen" },
  { eventId: "99e6098b-56e6-4860-bd99-5b7ca37d8aa7", placeId: "pilsen" },
  { eventId: "af510a97-61aa-44c3-96c9-8bd7f9079694", placeId: "dusseldorf" },
  { eventId: "31b34ecf-c7bd-4a3e-8290-b0637021e7e8", placeId: "schwechat", locationRole: "Municipality of the Klein-Schwechat brewery taken over by Dreher" },
  { eventId: "8baf91f4-44ab-4778-89a9-f02686655b31", placeId: "linz" },
  { eventId: "4a2d8c73-5b7e-48f9-9f84-4f0b4a5d2d3c", placeId: "new_south_wales" },
  { eventId: "a6f65ad7-9c42-4c8e-a5bd-bdd515926974", placeId: "leuven" },
  { eventId: "fa489044-b07d-4faa-98c5-1453f4547f28", placeId: "munich" },
  { eventId: "d9d4cd53-f213-49c2-9a41-ecc0892ff8a7", placeId: "london" },
  { eventId: "85ecfcf2-777b-433b-a089-c55366ff5061", placeId: "london" },
  { eventId: "ed867afc-e3eb-4b62-a0d8-c34d99812a58", placeId: "munich" },
  { eventId: "b70c5601-1045-4354-8d32-b64d2fb60cdc", placeId: "dusseldorf" },
  { eventId: "5a96e1c4-5c53-40d7-b8d4-ffbcb9d91d52", placeId: "london" },
  { eventId: "c8867b28-3818-4e50-9d17-38ae167653c0", placeId: "brussels" },
  { eventId: "db7e15c2-c920-4a82-bb89-dd37da31a7ec", placeId: "london" },
  { eventId: "35f31d3d-9ac1-4266-8313-0f2963a4526a", placeId: "burton" },
  { eventId: "5d0f8f8e-d99d-45eb-a9ee-bd6d4e87ed8f", placeId: "london" },
  { eventId: "1bde4a16-a956-45fe-afa6-a518404cb3f1", placeId: "hannover" },
  { eventId: "50bcce10-e987-45d5-af97-3bd08f31f498", placeId: "london" },
  { eventId: "7c13ca22-f279-481d-9451-7158c143d81d", placeId: "london" },
  { eventId: "0d6d02c8-e7df-444a-9e58-5811a08d2c3e", placeId: "england" },
  { eventId: "f3d84a72-981c-4d20-a6e9-7bc5f138462d", placeId: "berlin" },
  { eventId: "4bf0a5c9-8a85-4c0e-b534-bfc6eaa6eb97", placeId: "bamberg" },
  { eventId: "fc8a0853-2dd0-4d20-b4d7-72508fcb93c5", placeId: "england" },
  { eventId: "3a0a11fc-f17d-4d3f-8f1d-10867a8978f6", placeId: "linz" },
  { eventId: "2f6df9cc-41fb-49f1-a5bd-2d20a12a09fd", placeId: "england" },
  { eventId: "a2aa465c-2ff5-4349-9201-b41dde2d5910", placeId: "hannover" },
  { eventId: "74d74c0b-f912-48d1-bab3-76e245d8636f", placeId: "england" },
  { eventId: "65fc06c9-7499-4a3b-8c30-d0d761b95317", placeId: "bavaria" },
  { eventId: "9ab950bf-bcbd-485d-963f-874322da4f7d", placeId: "hannover" },
  { eventId: "4510a8cc-4699-437c-85a4-64226dd6ea22", placeId: "hannover" },
  { eventId: "614f229d-8cca-4453-9574-2a27bb0c9ea6", placeId: "prague" },
  { eventId: "0846be15-97f7-489e-8b80-c04ae2dddbeb", placeId: "einbeck" },
  { eventId: "26e735b5-91c4-4c4e-95c7-9c7863024d9a", placeId: "munich" },
  { eventId: "74f54c44-c34f-4f38-b2ee-3fc5657f058c", placeId: "bavaria" },
  { eventId: "d88c67e8-ef4f-40e4-b108-78f5f7f43112", placeId: "germany" },
  { eventId: "a2ac9d6a-00b5-4265-b5f8-082be730255d", placeId: "bayreuth" },
  // Zum WØL: brewery location,
  // not the award judging or ceremony venue.
  { eventId: "c194a104-d0e8-452c-aa31-a8b2758b4830", placeId: "saarbrucken", locationRole: "Home city of the award-winning brewery" },
  { eventId: "7837692b-6c5c-4374-98fd-88cfd39c1979", placeId: "ingolstadt" },
  { eventId: "9dc2ad9a-c595-4efe-a4f3-0ef1895ef1ca", placeId: "spencer" },
  { eventId: "41e58d3d-b599-4f6f-a063-391b85cb94cb", placeId: "lviv" },
  { eventId: "5814db3c-8cba-4a71-adb0-e12220d6d72c", placeId: "ponitz" },
  { eventId: "541bc456-96b0-4274-8795-72bde60940bf", placeId: "saarbrucken", locationRole: "City where the brewery was founded" },
  { eventId: "82cb6897-e873-4430-959d-76331a4dfccc", placeId: "hamont_achel" },
  { eventId: "959de442-726a-4aa1-a2d4-0d7c52234698", placeId: "sundbyberg" },
  { eventId: "b639f7c7-1677-4ee6-82b3-797588ca76ed", placeId: "bayreuth" },
  { eventId: "d94fbc2f-8337-42ae-a55a-f61e7598a151", placeId: "mundolsheim" },
  // Fixed UUID for this entry.
  // No marker is produced until the reviewed Cosmic Day entry is present.
  { eventId: "728a4a34-3b29-4011-90ad-3c0cb5bc6f17", placeId: "rosheim" },
  { eventId: "45d269b9-83fc-474a-853e-e25d90d58572", placeId: "connecticut" },
  { eventId: "9bd15f3e-955d-4f9b-b4e7-c3f657fdc597", placeId: "luxembourg" },
  { eventId: "635fe944-0200-4ee1-b9ac-10b9013b3419", placeId: "gundelfingen" },
  { eventId: "61c8cecc-5a79-4450-8c77-d7ad403bf912", placeId: "borgorose" },
  { eventId: "1dfd8df2-d3fe-48d7-b833-50eea3fe020f", placeId: "alkmaar" },
  { eventId: "edcd252c-6eb7-45c3-bcfe-7c339b220f7a", placeId: "seeon" },
  { eventId: "d79519f7-8352-4ebe-963f-38de88f19e0a", placeId: "wellington" },
  { eventId: "92e7686f-ded4-48d9-b447-6798fba1a19b", placeId: "zundert" },
  { eventId: "dc4d1e91-49d8-45b2-bb32-0c5a6f0b1a76", placeId: "spencer" },
  { eventId: "f8e2a013-e101-4baf-aa53-18bcf81d1666", placeId: "zundert" },
  { eventId: "2a14d843-b6ef-44d2-82cd-405b4aa2f3b1", placeId: "bayreuth" },
  { eventId: "a5016de5-f30e-4cd6-88f6-658ef95a6f45", placeId: "amsterdam" },
  { eventId: "6b75c060-a2c8-4bee-96e8-388f92741ee3", placeId: "stockholm" },
  { eventId: "3272b64e-7080-44e3-82a5-7a5ee67c76ab", placeId: "lyons" },
  { eventId: "9a31c82e-cde0-47cb-9207-42c764eb25d7", placeId: "copenhagen" },
  { eventId: "c560aa29-e3c4-46ca-bfe3-e675485c02ea", placeId: "sint_niklaas" },
  { eventId: "7f0f08d2-7532-4e56-b4da-1e9795d9f7c4", placeId: "waterbury" },
  { eventId: "30415aa2-4086-45b9-8f0f-5645ae424176", placeId: "lyons" },
  { eventId: "5067ad9e-adc7-4f28-a05c-82502e8c03de", placeId: "grand_rapids" },
  { eventId: "b5f3fe2d-4d4f-41ec-9af0-2373a20153d5", placeId: "uganda" },
  { eventId: "f74e2556-98b4-400c-b680-b5bef718468f", placeId: "south_korea" },
  { eventId: "f7daadfc-380f-41dd-98cf-15fb48e1a3e7", placeId: "watou" },
  { eventId: "4a6aa2a8-7418-4cf7-8e6c-b96c6747fd60", placeId: "cologne" },
  { eventId: "270ce132-baf5-4db1-89e1-ca6824d7f1bd", placeId: "boulder" },
  { eventId: "84ce95c0-99ef-4fc7-8907-052864728dd0", placeId: "boulder" },
  { eventId: "1f97be5e-e9b6-4c5e-858f-71bfbcb20c38", placeId: "frankfurt" },
  { eventId: "f47c6109-7cbb-4b14-aacd-348247b1ce63", placeId: "boulder" },
  { eventId: "f1a5446c-69f1-49fa-9440-e2a1411e521a", placeId: "golden" },
  { eventId: "f2034e4c-3315-4d90-bc26-d6b38124d7ac", placeId: "sonoma_county" },
  { eventId: "7acbf246-9e60-4a7c-93e3-9a0440078f6b", placeId: "san_francisco" },
  { eventId: "63e68f78-7047-46ec-8f4b-f72a7b428a5a", placeId: "san_francisco" },
  { eventId: "28c44abc-ca98-4226-b934-344325f26b80", placeId: "county_kerry" },
  { eventId: "ab86364d-96fe-48de-a6f9-5d3b82457631", placeId: "issum" },
  { eventId: "0a62f1b4-c063-4c84-b9e5-d185ac22c005", placeId: "dublin" },
  { eventId: "51d0838f-e965-4cf2-9e44-30b63d85fd8b", placeId: "rochester" },
  { eventId: "d4e9700a-2374-4e40-8479-c64f7fe9a770", placeId: "los_angeles" },
  { eventId: "9646bbd8-d1c3-4739-8220-d98e05cacaef", placeId: "milwaukee" },
  { eventId: "4096c3db-38c5-45f4-a302-f0e52849acf2", placeId: "leffe" },
  { eventId: "fa145035-6584-487a-a1b6-3264cfac85a7", placeId: "watou" },
  { eventId: "bef68171-05b9-4172-abb1-3b2f86bf4962", placeId: "madison" },
  { eventId: "f7cbec4d-f933-45f1-80d1-0d25f4e1c1c9", placeId: "des_moines" },
  { eventId: "a8ec2e19-72e7-442b-928e-86992022d3f4", placeId: "watou" },
  { eventId: "5f8ce0f2-5adf-4fb1-b5f7-3f9983ae1fc4", placeId: "tacuba" },
  { eventId: "92861bc5-6b9e-49e0-8d07-86593bd96958", placeId: "breendonk" },
  { eventId: "4ef27715-bc43-47f2-9a8c-1cfaf9bddfad", placeId: "kent" },
  { eventId: "b4ce5a85-cfd4-432a-b18a-95df53070e86", placeId: "cologne" },
  { eventId: "ee24e369-7207-4c93-9029-6a3917a1bf44", placeId: "south_korea" },
  { eventId: "7d346688-3c3e-41e3-9cb9-aac1faed39cb", placeId: "copenhagen" },
  { eventId: "39915d61-b1db-4091-8582-c9c24720f73b", placeId: "dublin" },
  { eventId: "f045bc01-f850-4b9f-bf11-a7120fe93750", placeId: "kent" },
  { eventId: "dd1951dc-4a09-482e-ae69-9b83903a2819", placeId: "cologne" },
  { eventId: "ec433f9a-cbe1-4ff0-8a21-a0f1c8a1b52e", placeId: "liege" },
  { eventId: "85e5ca8c-67dd-40ab-a5d0-be1abc27425b", placeId: "japan" },
  { eventId: "12e7d0cd-8139-4b7c-bfe3-18f95202ba7c", placeId: "rochefort" },
  { eventId: "3df5535f-0f59-463a-8e3e-ff80ec998e3a", placeId: "zatec" },
  { eventId: "5fc1091c-fcb1-4d10-bb57-4abea1b5304e", placeId: "oberlin" },
  { eventId: "9c741af2-bb18-4898-bf7b-61c3ea6a2842", placeId: "vilshofen" },
  { eventId: "a3ded352-08bd-4aa5-b1f4-88e850892395", placeId: "salisbury" },
  { eventId: "54f196f1-148f-44e6-be94-e616913f02ff", placeId: "tilburg" },
  { eventId: "7d0c6cf2-7e19-4b83-bd52-6a5f273c8f1a", placeId: "copenhagen" },
  { eventId: "2e3a7d43-56cb-4d64-a1ed-273bfc949747", placeId: "copenhagen" },
  { eventId: "eef3d3d2-4314-4e69-bf39-f48f391a1269", placeId: "mexico" },
  { eventId: "afc9089d-bf46-4811-894f-6b863d9418a3", placeId: "nova_scotia" },
  { eventId: "df9186f6-4a95-4a32-9510-352669b0d478", placeId: "sapporo" },
  { eventId: "bcc21c2d-2d5a-4fc7-b72e-6a7e7ac584ea", placeId: "copenhagen" },
  { eventId: "4de968bf-506a-4764-8e2c-703cc8170708", placeId: "frankfurt" },
  { eventId: "7a3c1f8b-6e42-4d9a-a8f1-2b507e3c96d4", placeId: "maxeville" },
  { eventId: "9a7df81e-47b2-4f28-9524-780c07f7b9a3", placeId: "dortmund" },
  { eventId: "f2d1fd9d-71ef-4c9f-bd39-2a8a3c6d8f72", placeId: "suez_canal" },
  { eventId: "8e864374-a831-49fc-927e-b599733e2afa", placeId: "cologne" },
  { eventId: "f4c99206-f92b-4d97-903a-45244e1034af", placeId: "dublin" },
  { eventId: "68e63a37-0a30-4cbd-a4df-0a0fbf0a229d", placeId: "vilshofen" },
  { eventId: "9ac63f50-c833-46f6-a804-73c1b29a02a0", placeId: "dublin" },
  { eventId: "54c61cb8-729d-4a60-95ba-c4d2438786f7", placeId: "dublin" },
  { eventId: "e8ea1e57-ff35-4bee-a5a4-e7e896b58f95", placeId: "dublin" },
  { eventId: "c4d61550-76bf-46ae-87ac-f4227671acfd", placeId: "cologne" },
  { eventId: "57f75266-58be-4629-914d-7f9c52726e75", placeId: "south_africa" },
  { eventId: "8123e71f-d6a6-4e6f-9ff5-5aa2726f6575", placeId: "dublin" },
  { eventId: "d68bdaca-3f0d-4ab4-b6ae-d704ad3ac293", placeId: "augsburg" },
  { eventId: "0cc3b627-e142-49a7-9d88-ee1092e67edf", placeId: "yakima" },
  { eventId: "42a143f1-9f22-47df-8ad8-75fb48870660", placeId: "cologne" },
  { eventId: "436ccda2-d4ec-467b-aa93-31f387b00989", placeId: "pittsburgh" },
  { eventId: "e1bfb3c4-3e1c-49f3-b51c-b6ee18f05b6f", placeId: "lurago_marinone" },
  { eventId: "c36c96a3-571d-40be-8a7e-31db54e05b71", placeId: "japan" },
  { eventId: "a42f1e43-0d04-49d8-a9eb-a30f26e5cb62", placeId: "dublin" },
  { eventId: "4105917a-3d85-429a-ba3f-0a7e627e190c", placeId: "kwazulu_natal" },
  { eventId: "3ec68fcb-a21f-468a-a224-d2be88dddb30", placeId: "bamberg" },
  { eventId: "d91fa15a-b064-4be6-b772-9eec87ae1c49", placeId: "augsburg" },
  { eventId: "9be64ee1-501d-475a-8738-f49870cd182a", placeId: "copenhagen" },
  { eventId: "3c8e5fb2-c25a-44dd-8bf3-b732189346c7", placeId: "burton" },
  { eventId: "6b47b7e8-fb88-454b-bcd1-5f38362e02e3", placeId: "burton" },
  { eventId: "d06337d4-6c23-4b62-9a3b-4e7c896a66dd", placeId: "saint_louis" },
  { eventId: "bb69d310-5072-45c5-8952-0a7ee76d07a1", placeId: "burton" },
  { eventId: "8c178785-e252-4f73-894f-37394eb62dd5", placeId: "trier" },
  { eventId: "9f3d5d3c-7f0d-4f0d-bfb4-4f6b44d9d91d", placeId: "burton" },
  { eventId: "e3f73470-c0b3-4b45-bf22-3c88e22d4ec0", placeId: "london" },
  { eventId: "88f38d47-4373-4d4f-98ce-5a15ebff33ba", placeId: "dublin" },
  { eventId: "d1840135-89ba-46a1-9979-7b80c85e51fc", placeId: "london" },
  { eventId: "0a5a3946-30db-4a61-8d4d-bc36cbda6a7b", placeId: "munich" },
  { eventId: "5731ec7c-c3d3-4b29-b8a1-3be305ffba8a", placeId: "bavaria" },
  { eventId: "40e2a397-0b13-48e3-962b-39ba26cc2e70", placeId: "munich" },
  { eventId: "40e2a397-0b13-48e3-962b-39ba26cc2e70", placeId: "einbeck" },
  { eventId: "c2b9d873-4f61-46ec-9b18-73d0a521f864", placeId: "kelheim" },
  { eventId: "c2b9d873-4f61-46ec-9b18-73d0a521f864", placeId: "brooklyn" },
  { eventId: "5297ae81-9ec4-4474-ba81-e4d39dc87037", placeId: "munich" },
  { eventId: "5297ae81-9ec4-4474-ba81-e4d39dc87037", placeId: "augsburg" },
  { eventId: "5297ae81-9ec4-4474-ba81-e4d39dc87037", placeId: "kelheim" },
  { eventId: "fdff7188-3c0a-42f6-aebf-50e6265c00af", placeId: "hamburg" },
  { eventId: "6a32d17f-5c67-42e8-a789-327029820fc6", placeId: "dollnitz" },
  { eventId: "145fc8aa-f8da-4c96-8bf5-321ea92ab1c7", placeId: "toledo" },
  { eventId: "8cd4c064-bc1e-42e3-969a-ff6e6b145c83", placeId: "chimay" },
  { eventId: "4c4a5507-89f0-4f97-9d50-ae8d5ff2f38e", placeId: "apalachicola" },
  { eventId: "6c6135b8-b146-4c7e-a48c-d0834b1e20ea", placeId: "tourpes" },
  { eventId: "8427e0c4-f9d6-4e02-99e8-35abf3424a5d", placeId: "philadelphia" },
  { eventId: "fa70e42a-26c4-4de7-a625-c4b38114c059", placeId: "dollnitz" },
  { eventId: "cc966f52-3915-47ab-a7b8-95a8793ff9e7", placeId: "stuttgart" },
  { eventId: "f02e6f91-5e95-4c11-a977-3eb9d064320f", placeId: "spalt" },
  { eventId: "af0f72ef-5abc-4a27-80ea-26a9050158d3", placeId: "el_shincal" },
  { eventId: "f39a12cb-5195-4e19-8bc3-acde6e5cb595", placeId: "cerro_baul" },
  { eventId: "a4f60659-4ef1-47ee-b4db-96684c848acb", placeId: "hamburg" },
  { eventId: "0d943876-63b0-431e-9423-f7be93bac315", placeId: "st_gallen" },
  { eventId: "ed05f879-22ec-4b0b-9e65-1874698ea4ba", placeId: "corbie" },
  { eventId: "a4459550-4d30-4523-bc90-c4f67d9d1865", placeId: "copan" },
  { eventId: "c14326d7-1262-473d-9374-8804192818f6", placeId: "aphrodisias" },
  { eventId: "3f0ebacd-a676-4dc9-b446-b4df87ad7f21", placeId: "giza" },
  { eventId: "8d3c9f41-6b72-4c8e-a6e5-1f9b27d043ac", placeId: "hierakonpolis" },
  { eventId: "9a870704-8fbf-4fd9-9871-b7550c23bb2f", placeId: "orval_abbey" },
  { eventId: "73c89ff0-d858-4e54-a627-b52992346407", placeId: "orval_abbey" },
  { eventId: "c78a1ff4-62d4-40ff-8102-b70e51380bb7", placeId: "orval_abbey" },
  { eventId: "4e8c5c29-2d38-40c3-b615-7987150a56fb", placeId: "orval_abbey" },
  { eventId: "df8ec894-7bfe-42a8-86e2-212c0fea5017", placeId: "orval_abbey" },
  { eventId: "65c93b99-3ee9-4260-a48c-e7675b335658", placeId: "godin_tepe" },
  { eventId: "26d3c1eb-65c7-4435-a093-62210d38b1dc", placeId: "deir_el_bahri" },
  { eventId: "e466350c-db9b-4c1d-9e9e-8016c7377998", placeId: "mijiaya" },
  { eventId: "c9287f0d-4968-491d-b6d8-abb83ce5e51d", placeId: "jiahu" },
  { eventId: "c96f798b-e46c-4b8b-83a7-6245aa1b795b", placeId: "raqefet_cave" },
  { eventId: "3db1fe4c-486e-4a18-a326-1d6ac5b3268a", placeId: "la_trappe_abbey" },
  { eventId: "8cd4c064-bc1e-42e3-969a-ff6e6b145c83", placeId: "scourmont_abbey" },
  { eventId: "4fbd6f1a-9f81-4913-a1f7-8db28a4161c1", placeId: "schwechat" },
  { eventId: "8c71a5b0-30df-4fd0-a5be-bf5f96fbf964", placeId: "schwechat" },
  { eventId: "e0f89b20-cbee-4eee-b0cc-b6797d21acc1", placeId: "schwechat" },
  { eventId: "9d69e1d6-4410-4e0c-9d7c-79a86377447d", placeId: "schwechat" },
  { eventId: "a301bcc0-00a7-4efb-902a-f30f07f982df", placeId: "westmalle_abbey" },
  { eventId: "87a4d6c0-06e6-44cf-b95f-a6a7d0fbc234", placeId: "westmalle_abbey" },
  { eventId: "6177e75c-62d0-4c83-901d-8b75a83d994f", placeId: "westmalle_abbey" },
  { eventId: "06f9caaf-85ef-4399-9c4b-9b7fb90e65f2", placeId: "westmalle_abbey" },
  { eventId: "4c25f5e6-d18d-4c4b-a387-6724e5cf2dbc", placeId: "westmalle_abbey" },
  { eventId: "c8655dff-2643-4395-b47b-81399f2d0f41", placeId: "westmalle_abbey" },
  { eventId: "2ce76876-3045-4c89-b8eb-5f0d354a19c2", placeId: "westmalle_abbey" },
  { eventId: "b86f21d4-4db9-4ef3-86bc-746729d50ae3", placeId: "united_kingdom" },
  { eventId: "1f744dd7-04b3-45df-a0ca-72ae06c5ce1e", placeId: "poland" },
  { eventId: "81a5d15f-211f-478b-a0a3-ea72ae657bd6", placeId: "guyana" },
  { eventId: "7d0849dc-a8e0-4ccd-becd-620a1579c259", placeId: "norway" },
  { eventId: "7e0d5f27-6ed8-4b5b-80e2-6b0e0e2f01df", placeId: "united_states" },
  { eventId: "7ea9a024-1d64-4e1f-a7b6-9d36f1e647a2", placeId: "norway" },
  { eventId: "9330cf60-9f27-42a8-9447-88af7f29ef42", placeId: "united_states" },
  { eventId: "953b1124-52f3-447b-9627-1d4628b726eb", placeId: "spain" },
  { eventId: "64f5354e-68b7-4610-92cc-f52c12e2c19d", placeId: "latvia" },
  { eventId: "ab70f293-c2f4-49ae-9f27-a0f004af2368", placeId: "belgium" },
  { eventId: "4f7f48fb-88a8-4b9c-bde2-cd6b3d5a7e95", placeId: "italy" },
  { eventId: "a82b79c5-38b4-41f7-81d5-746d930e4f3f", placeId: "italy" },
  { eventId: "b3d2f0aa-d71c-4510-a60d-a28afd8bc588", placeId: "netherlands" },
  { eventId: "f8b163ce-19de-49d1-9e9d-6e245b947aac", placeId: "argentina" },
  { eventId: "5e2c74a8-19d6-4f31-a7b9-83c0e6d25147", placeId: "scotland" },
  { eventId: "7002888d-fb14-4106-be2f-65a398c1e644", placeId: "belgium" },
  { eventId: "7002888d-fb14-4106-be2f-65a398c1e644", placeId: "united_states" },
  { eventId: "b782116d-f771-46cf-b845-40df8560d897", placeId: "czechia" },
  { eventId: "9a73cb61-135d-4a9e-bf12-7d682504ce91", placeId: "scotland" },
  { eventId: "d221ed67-04a9-4cdb-8f55-65e47d2c8da0", placeId: "italy" },
  { eventId: "0bdb993b-4c50-49fb-87bc-eace652d21b5", placeId: "germany" },
  { eventId: "2b7e5d25-f9d4-4e55-8bb4-6ab9bf83fa22", placeId: "australia" },
  { eventId: "d5c76557-68bb-425b-bde6-fe17fd3af063", placeId: "belgium" },
  { eventId: "d5c76557-68bb-425b-bde6-fe17fd3af063", placeId: "brazil" },
  { eventId: "207e5a72-b492-49d5-85d2-a1dc442e190a", placeId: "scotland" },
  { eventId: "ba0dc046-f09c-4650-a1d8-d2b2181706fe", placeId: "germany" },
  { eventId: "fea5964a-1d9d-4e22-b965-df5789d152dd", placeId: "united_kingdom" },
  { eventId: "5179a898-46e1-4248-ab99-0a55925cd2bb", placeId: "lammi" },
  { eventId: "15086b28-c388-42fa-8879-6a9512fb11d0", placeId: "south_africa" },
  { eventId: "15086b28-c388-42fa-8879-6a9512fb11d0", placeId: "united_states" },
  { eventId: "7fb05743-23a0-428b-b309-322c9d0ee1e4", placeId: "belgium" },
  { eventId: "2560ee38-b17c-4b7e-9854-35ac3940da82", placeId: "burkina_faso" },
  { eventId: "1efda31e-570f-4f80-a30d-f9ad8aff29af", placeId: "norway" },
  { eventId: "7e7d0196-85a7-4e48-b36e-a6b0bd64101b", placeId: "zimbabwe" },
  { eventId: "89f8ff51-2f62-46c6-a221-b8b8c71b1947", placeId: "united_kingdom" },
  { eventId: "bb0349b1-1d5f-44fd-9b5b-23e31c24f1e4", placeId: "united_kingdom" },
  { eventId: "4ef8c53e-1c20-4697-a87a-2028402ec164", placeId: "czechia" },
  { eventId: "5e6120e0-4552-4e69-8db4-a9cd59dd81ea", placeId: "united_states" },
  { eventId: "6ebd8e53-7fe4-469e-b625-303c6919898a", placeId: "united_states" },
  { eventId: "7081f145-0053-4f98-8351-c12dab7da28d", placeId: "england" },
  { eventId: "f3cfd8b3-fd4b-4bc2-bff7-0b47dbe40cbc", placeId: "belgium" },
  { eventId: "6c73c2e5-3ad8-4bde-8e3d-5db6e930bf66", placeId: "united_kingdom" },
  { eventId: "95b73f55-92fb-47ee-a16f-8f965506ecb0", placeId: "germany" },
  { eventId: "0e75fe1e-b986-4e49-a417-8b3de831d471", placeId: "united_kingdom" },
  { eventId: "df11579c-192c-4adf-a9dd-a36b66a6c788", placeId: "united_kingdom" },
  { eventId: "d7e899e6-5c22-4639-a71e-e38dfcb69bd6", placeId: "united_kingdom" },
  { eventId: "934e6774-df8c-4855-b1b8-376e548f753f", placeId: "united_states" },
  { eventId: "3f73dbbc-8a99-445f-af74-bfef62fb23b4", placeId: "united_states" },
  { eventId: "3ac7e3d4-9d07-4993-b6fc-c2a4f09cb189", placeId: "scotland" },
  { eventId: "7f774669-e8ba-42fe-a311-0457064be198", placeId: "united_kingdom" },
  { eventId: "f5f7dbe8-0e67-4a7d-9f90-fcc8e6cb0d3a", placeId: "burton" },
  { eventId: "391b7246-5cc8-42dd-81a2-67995b0164d6", placeId: "england" },
  { eventId: "f8df3828-d10e-43d2-88bd-633f246d3027", placeId: "france" },
  { eventId: "f8df3828-d10e-43d2-88bd-633f246d3027", placeId: "spain" },
  { eventId: "2e2ea2c0-6cc8-4b49-85db-a29643e01fc7", placeId: "egypt" },
  { eventId: "13390433-377d-4dfc-8536-b0919c0d78b9", placeId: "rethmar" },
  { eventId: "08659e79-0529-4456-b4e0-26dba6ad12c8", placeId: "berlin_maryland" },
  { eventId: "a715dc3c-c831-4f91-878a-698f0eb56618", placeId: "romrod" },
  { eventId: "297a903d-192a-486c-ba57-3f8b9ec4b8fb", placeId: "truchtlaching" },
  { eventId: "8b6a0806-6e41-4a1e-b62f-9e05a6a185f6", placeId: "tokyo" },
  { eventId: "8c917b19-9438-4f33-8391-6dc7b82a68ac", placeId: "pajottenland" },
  { eventId: "08d9c2ab-4738-421d-8605-cd8f67af28f3", placeId: "santa_ynez_valley" },
  { eventId: "5a1d3ff4-44d7-4f83-aa75-8cd6479477fa", placeId: "vail" },
  { eventId: "6bae3a84-6cf7-4768-a907-460016117b97", placeId: "east_boston" },
  { eventId: "a50dfb0a-f8a1-4796-a9a0-3ccdc415a356", placeId: "buggenhout" },
  { eventId: "c57d5a7f-efb6-4fe2-bc80-468b28bc852a", placeId: "fort_bragg" },
  { eventId: "4a6f7b9e-4d7f-4f44-9c0c-0e9fbc1dc2f5", placeId: "temecula" },
  { eventId: "29dbc63e-a8d4-4131-878e-63f7aa47e0e5", placeId: "juneau" },
  { eventId: "46a0a69a-9dc8-4d55-b193-174092b37a2a", placeId: "estes_park" },
  { eventId: "81b6d9aa-b72e-4ac2-a60f-088a6d4718e6", placeId: "achouffe" },
  { eventId: "1a6d26a3-0dc8-4b35-8e3d-32d7d8dd5d44", placeId: "chico" },
  { eventId: "b869cd62-745d-42c1-97d6-551151c9fd69", placeId: "esen" },
  { eventId: "34ae7857-5111-4bcb-b909-f640c7081bb5", placeId: "trumpington" },
  { eventId: "e97c6b0a-c6d2-4c78-a1aa-41167695293e", placeId: "dollnitz", locationRole: "Village of the original estate brewery whose tradition was revived in Leipzig" },
  { eventId: "234e4ec0-c71e-4f15-9083-f9f16a41d1a1", placeId: "worms" },
  { eventId: "2cbe5856-3fcb-46f8-90c0-8ce512e8c529", placeId: "abydos" },
  { eventId: "e7e92153-5bea-41db-bac1-68571a4d7e57", placeId: "northern_great_plains" },
  { eventId: "7e3d29e1-4d1b-46d8-b298-2c0f65106ee3", placeId: "united_kingdom" },
  { eventId: "ee7a2dd2-f45b-47da-83e8-4da91819751c", placeId: "united_kingdom" },
  { eventId: "ae88f5c8-731a-4fbb-a53e-3613918506a3", placeId: "united_kingdom" },
  { eventId: "32a43f61-3bfa-4d2f-a4bd-872751c93415", placeId: "nigeria" },
  { eventId: "58aff98d-8060-4ea4-9be8-077105ace486", placeId: "united_states" },
  { eventId: "5268edf3-7ffd-4a8b-b7e4-709aa5eb231a", placeId: "united_kingdom" },
  { eventId: "e37b2c89-f38e-4a6e-9020-d266cf91b8c7", placeId: "united_states" },
  { eventId: "a62f9965-4c69-41c7-b784-109b42a61727", placeId: "breendonk" },
  { eventId: "a3d91022-072b-4ef8-bce3-484671bbdd07", placeId: "united_states" },
  { eventId: "8f32884d-a4f5-4482-8e13-80bffb3abde7", placeId: "europe" },
  { eventId: "fc28dbdd-dff2-4093-9012-095084235efc", placeId: "newark" },
  { eventId: "fc28dbdd-dff2-4093-9012-095084235efc", placeId: "richmond" },
  { eventId: "81fc42e9-e588-4735-9967-da9e82f4d1fc", placeId: "new_york_city" },
  { eventId: "d1ee9f1f-9e73-4b3a-a2aa-c8647ef52ac1", placeId: "saint_louis" },
  { eventId: "1f66e4de-79ef-49f4-9ae1-f50f9dcdbb8d", placeId: "london" },
  { eventId: "b39bb748-a480-4bbf-9886-663818dc02bf", placeId: "belgium" },
  { eventId: "468579b2-7a55-46a8-9e64-e9ff7f97373c", placeId: "north_america" },
  { eventId: "468579b2-7a55-46a8-9e64-e9ff7f97373c", placeId: "ceske_budejovice" },
  { eventId: "187f3b31-3d4e-45c9-97ac-e9b631d941ec", placeId: "united_states" },
  { eventId: "187f3b31-3d4e-45c9-97ac-e9b631d941ec", placeId: "ceske_budejovice" },
  { eventId: "5cf8d974-5d8e-4f17-a3fe-2a290f7e4f6b", placeId: "france" },
  { eventId: "f7049922-4fd0-4809-94dc-ce421b1eb10a", placeId: "france" },
  { eventId: "726b430e-c62f-4aa1-b923-5e0863ade1f8", placeId: "france" },
  { eventId: "d18f67e9-c129-46c5-a934-380bd73a7ef4", placeId: "france" },
  { eventId: "d18f67e9-c129-46c5-a934-380bd73a7ef4", placeId: "germany" },
  { eventId: "42b740ed-a0ee-43dc-8028-fbef8639d77e", placeId: "france" },
  { eventId: "3af719da-588d-42a2-af7a-be83afcb96b9", placeId: "united_kingdom" },
  { eventId: "e4488256-fca0-49f3-ba7b-f72864c8480e", placeId: "united_kingdom" },
  { eventId: "ec40e7b8-e6b9-4890-9f6c-c698d3182171", placeId: "england" },
  { eventId: "9526430c-7a58-40e9-b32e-dd09e8ef92ce", placeId: "germany" },
  { eventId: "a7d4a5ee-3fe2-4cb2-b983-8de737baef1c", placeId: "iraq" },
  { eventId: "7b9ed8c2-2db7-4ad8-a067-9cc37d748e4b", placeId: "iraq" },
  { eventId: "98b750d7-80a1-4758-a099-5287187d5c72", placeId: "iraq" },
  { eventId: "b3c9dcab-5e85-47c7-859b-36c99aca37cb", placeId: "michelstadt" },
  { eventId: "8d33eb4c-daba-48fd-af2f-91a28bf1ad32", placeId: "chico" },
  { eventId: "fa42e840-70ab-458e-8483-16ce7101bf7e", placeId: "erding" },
  { eventId: "da934d5a-27d7-49ed-b6c0-542e15329775", placeId: "belgium" },
  { eventId: "c9f6b31c-d3fe-4272-9329-4dad8526fbe0", placeId: "belgium" },
  { eventId: "c9f6b31c-d3fe-4272-9329-4dad8526fbe0", placeId: "netherlands" },
  { eventId: "c9f6b31c-d3fe-4272-9329-4dad8526fbe0", placeId: "germany" },
  { eventId: "e31756ef-7544-4f09-9634-7e9dd617bf62", placeId: "belgium" },
  { eventId: "e31756ef-7544-4f09-9634-7e9dd617bf62", placeId: "pajottenland" },
  { eventId: "2de4cb9a-3d70-4f44-bf4d-e0a77af36e3a", placeId: "adamstown" },
  // The cited Cooling Post history locates construction at Maschinenfabrik
  // Augsburg and installation in Trieste, not the Dreher brewery in Schwechat.
  { eventId: "b9a15e3a-56b5-43e6-b5f3-7cbf2c4255ad", placeId: "augsburg", locationRole: "City where Linde’s 1876 ammonia refrigeration prototype was built" },
  { eventId: "51cfd1be-6bb3-4187-8004-6de627ded7fc", placeId: "lower_yangzi" },
  { eventId: "2f4c9537-d65e-431a-8247-1d139519bf3c", placeId: "boernicke" },
  { eventId: "e2eec07c-37b5-4a69-af4e-314acba829d6", placeId: "timmendorfer_strand" },
  {
    eventId: "7f17d369-7120-4614-b6b6-8740a2f4e1cf",
    placeId: "united_states",
    locationRole: "Country of the organization issuing the guidelines",
  },
  { eventId: "2adad940-15db-4407-83dd-62383d2b93a5", placeId: "malle" },
  { eventId: "7a02e86e-7b4a-491c-9d6e-dd9c0e464903", placeId: "baarle_hertog" },
  { eventId: "28e573d1-cc5f-4a4b-a8c7-f3eb5c32e5c2", placeId: "berlin" },
  { eventId: "ab79b574-6844-4d0e-a1f6-5ad50520bc67", placeId: "berlin" },
  { eventId: "5b1fddba-8460-42a7-91d1-72a7cc551b67", placeId: "berlin" },
  // Lemke opening proposal: sql/lemke-opening/lemke-opening-entry.json. The brewery history
  // and BeerVisits establish Berlin; reuse the city reference, not an exact pin.
  // This assignment produces no marker until the approved event is published.
  { eventId: "8064fd39-5f7a-4b81-9247-5e99bd6b06f2", placeId: "berlin", locationRole: "City where Brauhaus Lemke opened near Hackescher Markt" },
  // Editorial gap entries use fixed UUIDs.
  // Assignments only produce markers once the human-reviewed events exist.
  { eventId: "68a21222-c9dc-4217-a588-44e6cc1c5976", placeId: "gothenburg", locationRole: "City of the documented local porter production" },
  { eventId: "926dd3d4-8c49-4cbf-b596-ac8399a4d44d", placeId: "freising", locationRole: "City containing Weihenstephan, where the brewing course was established" },
  { eventId: "c2469926-c733-4e68-b104-87e3dfb51974", placeId: "tokyo", locationRole: "Head-office city of the newly combined brewing company" },
  { eventId: "c172b78c-4ff2-4caa-8b7c-910259f20392", placeId: "japan", locationRole: "Country whose postwar deconcentration policy divided the brewing company" },
  { eventId: "245a1d93-a98e-432f-b69a-eb56e33b3051", placeId: "united_states", locationRole: "Country of the society issuing the beer-analysis method" },
  { eventId: "4dd99583-d78b-452f-995f-b9a71c1bf2a1", placeId: "united_states", locationRole: "Country of Meilgaard’s Stroh Brewery affiliation in the published paper" },
  { eventId: "4dd99583-d78b-452f-995f-b9a71c1bf2a1", placeId: "united_kingdom", locationRole: "Country of Dalgliesh and Clapperton’s Brewing Research Foundation affiliation" },
  { eventId: "895f440c-8e6d-4bbc-acb8-0891be88f35c", placeId: "brazil", locationRole: "Country of the Brahma–Antarctica combination" },
  // Weihenstephan proposals: audits/editorial-research/weihenstephan-three-entries/weihenstephan-three-entries.json. The cited
  // institutional and brewery sources establish Freising; reuse its city
  // reference for the college and brewery. No marker appears until publication.
  { eventId: "5f745223-1f28-4a4d-ae48-f6b2034a5bc7", placeId: "freising", locationRole: "City containing Weihenstephan’s brewing college incorporated into TH Munich" },
  { eventId: "cb322b2a-757e-49c7-9db2-e7fa9737d468", placeId: "freising", locationRole: "City containing the Weihenstephan brewery that introduced the alcohol-free wheat beer" },
  { eventId: "fbb1bd3b-1b49-4297-907e-0e9e03a4b3f1", placeId: "freising", locationRole: "City containing the Weihenstephan brewery that first brewed the anniversary Kellerbier" },
  { eventId: "323eebbe-3729-4b3f-81cf-8a3f31dfec5d", placeId: "dublin", locationRole: "City where Shane Kelly launched DOT Brew" },
  // Wheat beer history. Locations refer to the subjects of the entries.
  { eventId: "5d728619-33ce-5a5a-8ff2-7590ba9e8283", placeId: "bavaria", locationRole: "Territory covered by the electoral brewing restriction" },
  { eventId: "acf5384e-b029-5af1-84bc-2354a3778b4c", placeId: "munich", locationRole: "City where the royal Hofbräuhaus brewed the beer Lermer analyzed" },
  { eventId: "b9535694-5de2-5ada-b95a-53851924e665", placeId: "hofgut_farny", locationRole: "Hofgut Dürren estate where Farny brewed its clear wheat beer" },
  { eventId: "210ee753-f1e0-52ec-b396-62eaa50dc399", placeId: "erding", locationRole: "Home of the brewery that began exporting wheat beer to Austria" },
  { eventId: "6a150c10-9f1b-5d84-b428-65fd4bed22d5", placeId: "bayreuth", locationRole: "City where Gebr. Maisel expanded its wheat-beer range" },
  { eventId: "0d91a8c0-bbe6-5aeb-993a-d0d0fa41816c", placeId: "bavaria", locationRole: "Region covered by the brewery production figures" },
  { eventId: "9cbad29b-72c9-5a7a-b3eb-ab6cdad3719d", placeId: "freising", locationRole: "Home of the brewery that made the award-winning Vitus" },
  { eventId: "99b6930e-cfce-5956-b861-92da94d97617", placeId: "freising", locationRole: "City of the Technical University of Munich research center at Weihenstephan" },
  { eventId: "e97c6b0a-c6d2-4c78-a1aa-41167695293e", placeId: "leipzig", locationRole: "City where Armin Brandt made the commercial trial brew at Zum Kaiser Napoleon" },
  { eventId: "7c19e5b4-82a6-4f31-b7d8-5e0c96a24371", placeId: "united_states", locationRole: "Country of the American wheat and rye styles covered by the judging guidelines" },
  { eventId: "36ad7c0f-2142-4bb3-a1f2-a642a6b96685", placeId: "leipzig", locationRole: "City where Valentin Lapp made his alcohol-free beer in the Lindenau district" },
  { eventId: "bab53528-6e19-4bfc-aff3-a9a9f097acaa", placeId: "iraq", locationRole: "Modern country of the tablet’s reported findspots. The precise provenance is uncertain." },
  { eventId: "7dcbe236-0020-488b-b56e-ea1c25fe6915", placeId: "pombia", locationRole: "Municipality of the Baù burial ground where the cup was found" },
  { eventId: "52411de6-e4ea-4c94-9d25-9316484587d9", placeId: "delft", locationRole: "City where Leeuwenhoek observed yeast in beer" },
  { eventId: "f3468d4f-f162-4a85-920d-5df559d7ef37", placeId: "london", locationRole: "City where Baverstock presented his findings to brewers" },
  { eventId: "139fec1f-1cb5-46ac-987d-829c09d7c9a4", placeId: "london", locationRole: "City of Goodwyn’s Red Lion Brewery in East Smithfield" },
  { eventId: "7d7a2e31-1996-4779-b1d2-73b9d4d7a7c6", placeId: "london", locationRole: "City of Whitbread’s Chiswell Street brewery" },
  { eventId: "e17dbe63-398b-46df-b036-46b12e2857c2", placeId: "munich", locationRole: "City where Spaten hosted Linde’s experimental ice machine" },
  { eventId: "807452b3-8e14-4de2-aa11-ece317069293", placeId: "san_francisco", locationRole: "City of the 1971 Anchor Steam bottling" },
  { eventId: "1b6469ff-4a1b-4cd8-a396-fe443045d394", placeId: "bobo_dioulasso", locationRole: "Center of the western survey area including surrounding villages" },
  { eventId: "1b6469ff-4a1b-4cd8-a396-fe443045d394", placeId: "ouagadougou", locationRole: "Center of the survey area around the capital including surrounding villages" },
  { eventId: "f66bb094-44ac-4bc3-9409-b9e265bfe0a6", placeId: "miller_valley" },
];

export function buildMapLocations(
  events: readonly TimelineEvent[]
): MapLocation[] {
  const eventById = new Map(events.map((event) => [event.id, event]));

  return MAP_LOCATION_ASSIGNMENTS.flatMap((assignment) => {
    const event = eventById.get(assignment.eventId);
    if (!event) return [];

    const place = MAP_PLACES[assignment.placeId];

    return [
      {
        id: `${assignment.eventId}-${assignment.placeId}`,
        eventId: event.id,
        eventTitle: event.title,
        eventHref: getEventPath(event.id, event.title),
        eventDateLabel: formatEventDate(event),
        category: event.category ?? null,
        historicalYear: getEventTimelineYear(event),
        chronology: {
          event_date: event.event_date,
          historical_year: event.historical_year,
        },
        latitude: place.latitude,
        longitude: place.longitude,
        placeId: assignment.placeId,
        placeName: place.name,
        locationRole: assignment.locationRole ?? place.locationRole,
        precision: place.precision,
      },
    ];
  });
}
