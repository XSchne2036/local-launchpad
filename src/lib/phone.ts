// Telefonnummern je Suchland: führende 0 -> Ländercode, wa.me nur Ziffern.
import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/max";
// Gemeinsame Tabelle fuer Cockpit, Suchdienst und importierte Alt-Daten.
export type Country = { code: string; dial: string; name: string; trunk: string; flag: string };

export const COUNTRIES: Country[] = [
  { code: "DE", dial: "49", name: "Deutschland", trunk: "0", flag: "🇩🇪" },
  { code: "AT", dial: "43", name: "Österreich", trunk: "0", flag: "🇦🇹" },
  { code: "CH", dial: "41", name: "Schweiz", trunk: "0", flag: "🇨🇭" },
  { code: "LI", dial: "423", name: "Liechtenstein", trunk: "", flag: "🇱🇮" },
  { code: "LU", dial: "352", name: "Luxemburg", trunk: "", flag: "🇱🇺" },
  { code: "BE", dial: "32", name: "Belgien", trunk: "0", flag: "🇧🇪" },
  { code: "US", dial: "1", name: "USA", trunk: "1", flag: "🇺🇸" },
  { code: "CA", dial: "1", name: "Kanada", trunk: "1", flag: "🇨🇦" },
  { code: "GB", dial: "44", name: "Vereinigtes Königreich", trunk: "0", flag: "🇬🇧" },
  { code: "IE", dial: "353", name: "Irland", trunk: "0", flag: "🇮🇪" },
  { code: "AU", dial: "61", name: "Australien", trunk: "0", flag: "🇦🇺" },
  { code: "NZ", dial: "64", name: "Neuseeland", trunk: "0", flag: "🇳🇿" },
  { code: "ZA", dial: "27", name: "Südafrika", trunk: "0", flag: "🇿🇦" },
  { code: "SG", dial: "65", name: "Singapur", trunk: "", flag: "🇸🇬" },
  { code: "IN", dial: "91", name: "Indien", trunk: "0", flag: "🇮🇳" },
  { code: "NG", dial: "234", name: "Nigeria", trunk: "0", flag: "🇳🇬" },
  { code: "GH", dial: "233", name: "Ghana", trunk: "0", flag: "🇬🇭" },
  { code: "KE", dial: "254", name: "Kenia", trunk: "0", flag: "🇰🇪" },
  { code: "JM", dial: "1", name: "Jamaika", trunk: "1", flag: "🇯🇲" },
  { code: "MT", dial: "356", name: "Malta", trunk: "", flag: "🇲🇹" },
  { code: "ZM", dial: "260", name: "Sambia", trunk: "0", flag: "🇿🇲" },
  { code: "ZW", dial: "263", name: "Simbabwe", trunk: "0", flag: "🇿🇼" },
  { code: "PH", dial: "63", name: "Philippinen", trunk: "0", flag: "🇵🇭" },
  { code: "ID", dial: "62", name: "Indonesien", trunk: "0", flag: "🇮🇩" },
  { code: "TZ", dial: "255", name: "Tansania", trunk: "0", flag: "🇹🇿" },
  { code: "MA", dial: "212", name: "Marokko", trunk: "0", flag: "🇲🇦" },
  { code: "UG", dial: "256", name: "Uganda", trunk: "0", flag: "🇺🇬" },
  { code: "BW", dial: "267", name: "Botswana", trunk: "", flag: "🇧🇼" },
  { code: "MZ", dial: "258", name: "Mosambik", trunk: "", flag: "🇲🇿" },
  { code: "SC", dial: "248", name: "Seychellen", trunk: "", flag: "🇸🇨" },
  { code: "MG", dial: "261", name: "Madagaskar", trunk: "0", flag: "🇲🇬" },
  { code: "SO", dial: "252", name: "Somalia", trunk: "0", flag: "🇸🇴" },
  { code: "ES", dial: "34", name: "Spanien", trunk: "", flag: "🇪🇸" },
  { code: "DK", dial: "45", name: "Dänemark", trunk: "", flag: "🇩🇰" },
  { code: "MW", dial: "265", name: "Malawi", trunk: "0", flag: "🇲🇼" },
  { code: "LS", dial: "266", name: "Lesotho", trunk: "", flag: "🇱🇸" },
  { code: "SZ", dial: "268", name: "Eswatini", trunk: "", flag: "🇸🇿" },
  // Alle weiteren Länder, alphabetisch (Vorwahl und Verkehrsausscheidungsziffer aus libphonenumber).
  { code: "AF", dial: "93", name: "Afghanistan", trunk: "0", flag: "🇦🇫" },
  { code: "EG", dial: "20", name: "Ägypten", trunk: "0", flag: "🇪🇬" },
  { code: "AX", dial: "358", name: "Ålandinseln", trunk: "0", flag: "🇦🇽" },
  { code: "AL", dial: "355", name: "Albanien", trunk: "0", flag: "🇦🇱" },
  { code: "DZ", dial: "213", name: "Algerien", trunk: "0", flag: "🇩🇿" },
  { code: "AS", dial: "1", name: "Amerikanisch-Samoa", trunk: "1", flag: "🇦🇸" },
  { code: "VI", dial: "1", name: "Amerikanische Jungferninseln", trunk: "1", flag: "🇻🇮" },
  { code: "AD", dial: "376", name: "Andorra", trunk: "", flag: "🇦🇩" },
  { code: "AO", dial: "244", name: "Angola", trunk: "", flag: "🇦🇴" },
  { code: "AI", dial: "1", name: "Anguilla", trunk: "1", flag: "🇦🇮" },
  { code: "AG", dial: "1", name: "Antigua und Barbuda", trunk: "1", flag: "🇦🇬" },
  { code: "GQ", dial: "240", name: "Äquatorialguinea", trunk: "", flag: "🇬🇶" },
  { code: "AR", dial: "54", name: "Argentinien", trunk: "0", flag: "🇦🇷" },
  { code: "AM", dial: "374", name: "Armenien", trunk: "0", flag: "🇦🇲" },
  { code: "AW", dial: "297", name: "Aruba", trunk: "", flag: "🇦🇼" },
  { code: "AC", dial: "247", name: "Ascension", trunk: "", flag: "🇦🇨" },
  { code: "AZ", dial: "994", name: "Aserbaidschan", trunk: "0", flag: "🇦🇿" },
  { code: "ET", dial: "251", name: "Äthiopien", trunk: "0", flag: "🇪🇹" },
  { code: "BS", dial: "1", name: "Bahamas", trunk: "1", flag: "🇧🇸" },
  { code: "BH", dial: "973", name: "Bahrain", trunk: "", flag: "🇧🇭" },
  { code: "BD", dial: "880", name: "Bangladesch", trunk: "0", flag: "🇧🇩" },
  { code: "BB", dial: "1", name: "Barbados", trunk: "1", flag: "🇧🇧" },
  { code: "BY", dial: "375", name: "Belarus", trunk: "8", flag: "🇧🇾" },
  { code: "BZ", dial: "501", name: "Belize", trunk: "", flag: "🇧🇿" },
  { code: "BJ", dial: "229", name: "Benin", trunk: "", flag: "🇧🇯" },
  { code: "BM", dial: "1", name: "Bermuda", trunk: "1", flag: "🇧🇲" },
  { code: "BT", dial: "975", name: "Bhutan", trunk: "", flag: "🇧🇹" },
  { code: "BO", dial: "591", name: "Bolivien", trunk: "0", flag: "🇧🇴" },
  { code: "BA", dial: "387", name: "Bosnien und Herzegowina", trunk: "0", flag: "🇧🇦" },
  { code: "BR", dial: "55", name: "Brasilien", trunk: "0", flag: "🇧🇷" },
  { code: "VG", dial: "1", name: "Britische Jungferninseln", trunk: "1", flag: "🇻🇬" },
  { code: "IO", dial: "246", name: "Britisches Territorium im Indischen Ozean", trunk: "", flag: "🇮🇴" },
  { code: "BN", dial: "673", name: "Brunei Darussalam", trunk: "", flag: "🇧🇳" },
  { code: "BG", dial: "359", name: "Bulgarien", trunk: "0", flag: "🇧🇬" },
  { code: "BF", dial: "226", name: "Burkina Faso", trunk: "", flag: "🇧🇫" },
  { code: "BI", dial: "257", name: "Burundi", trunk: "", flag: "🇧🇮" },
  { code: "CV", dial: "238", name: "Cabo Verde", trunk: "", flag: "🇨🇻" },
  { code: "CL", dial: "56", name: "Chile", trunk: "", flag: "🇨🇱" },
  { code: "CN", dial: "86", name: "China", trunk: "0", flag: "🇨🇳" },
  { code: "CK", dial: "682", name: "Cookinseln", trunk: "", flag: "🇨🇰" },
  { code: "CR", dial: "506", name: "Costa Rica", trunk: "", flag: "🇨🇷" },
  { code: "CI", dial: "225", name: "Côte d’Ivoire", trunk: "", flag: "🇨🇮" },
  { code: "CW", dial: "599", name: "Curaçao", trunk: "", flag: "🇨🇼" },
  { code: "DM", dial: "1", name: "Dominica", trunk: "1", flag: "🇩🇲" },
  { code: "DO", dial: "1", name: "Dominikanische Republik", trunk: "1", flag: "🇩🇴" },
  { code: "DJ", dial: "253", name: "Dschibuti", trunk: "", flag: "🇩🇯" },
  { code: "EC", dial: "593", name: "Ecuador", trunk: "0", flag: "🇪🇨" },
  { code: "SV", dial: "503", name: "El Salvador", trunk: "", flag: "🇸🇻" },
  { code: "ER", dial: "291", name: "Eritrea", trunk: "0", flag: "🇪🇷" },
  { code: "EE", dial: "372", name: "Estland", trunk: "", flag: "🇪🇪" },
  { code: "FK", dial: "500", name: "Falklandinseln", trunk: "", flag: "🇫🇰" },
  { code: "FO", dial: "298", name: "Färöer", trunk: "", flag: "🇫🇴" },
  { code: "FJ", dial: "679", name: "Fidschi", trunk: "", flag: "🇫🇯" },
  { code: "FI", dial: "358", name: "Finnland", trunk: "0", flag: "🇫🇮" },
  { code: "FR", dial: "33", name: "Frankreich", trunk: "0", flag: "🇫🇷" },
  { code: "GF", dial: "594", name: "Französisch-Guayana", trunk: "0", flag: "🇬🇫" },
  { code: "PF", dial: "689", name: "Französisch-Polynesien", trunk: "", flag: "🇵🇫" },
  { code: "GA", dial: "241", name: "Gabun", trunk: "", flag: "🇬🇦" },
  { code: "GM", dial: "220", name: "Gambia", trunk: "", flag: "🇬🇲" },
  { code: "GE", dial: "995", name: "Georgien", trunk: "0", flag: "🇬🇪" },
  { code: "GI", dial: "350", name: "Gibraltar", trunk: "", flag: "🇬🇮" },
  { code: "GD", dial: "1", name: "Grenada", trunk: "1", flag: "🇬🇩" },
  { code: "GR", dial: "30", name: "Griechenland", trunk: "", flag: "🇬🇷" },
  { code: "GL", dial: "299", name: "Grönland", trunk: "", flag: "🇬🇱" },
  { code: "GP", dial: "590", name: "Guadeloupe", trunk: "0", flag: "🇬🇵" },
  { code: "GU", dial: "1", name: "Guam", trunk: "1", flag: "🇬🇺" },
  { code: "GT", dial: "502", name: "Guatemala", trunk: "", flag: "🇬🇹" },
  { code: "GG", dial: "44", name: "Guernsey", trunk: "0", flag: "🇬🇬" },
  { code: "GN", dial: "224", name: "Guinea", trunk: "", flag: "🇬🇳" },
  { code: "GW", dial: "245", name: "Guinea-Bissau", trunk: "", flag: "🇬🇼" },
  { code: "GY", dial: "592", name: "Guyana", trunk: "", flag: "🇬🇾" },
  { code: "HT", dial: "509", name: "Haiti", trunk: "", flag: "🇭🇹" },
  { code: "HN", dial: "504", name: "Honduras", trunk: "", flag: "🇭🇳" },
  { code: "IQ", dial: "964", name: "Irak", trunk: "0", flag: "🇮🇶" },
  { code: "IR", dial: "98", name: "Iran", trunk: "0", flag: "🇮🇷" },
  { code: "IS", dial: "354", name: "Island", trunk: "", flag: "🇮🇸" },
  { code: "IM", dial: "44", name: "Isle of Man", trunk: "0", flag: "🇮🇲" },
  { code: "IL", dial: "972", name: "Israel", trunk: "0", flag: "🇮🇱" },
  { code: "IT", dial: "39", name: "Italien", trunk: "", flag: "🇮🇹" },
  { code: "JP", dial: "81", name: "Japan", trunk: "0", flag: "🇯🇵" },
  { code: "YE", dial: "967", name: "Jemen", trunk: "0", flag: "🇾🇪" },
  { code: "JE", dial: "44", name: "Jersey", trunk: "0", flag: "🇯🇪" },
  { code: "JO", dial: "962", name: "Jordanien", trunk: "0", flag: "🇯🇴" },
  { code: "KY", dial: "1", name: "Kaimaninseln", trunk: "1", flag: "🇰🇾" },
  { code: "KH", dial: "855", name: "Kambodscha", trunk: "0", flag: "🇰🇭" },
  { code: "CM", dial: "237", name: "Kamerun", trunk: "", flag: "🇨🇲" },
  { code: "BQ", dial: "599", name: "Karibische Niederlande", trunk: "", flag: "🇧🇶" },
  { code: "KZ", dial: "7", name: "Kasachstan", trunk: "8", flag: "🇰🇿" },
  { code: "QA", dial: "974", name: "Katar", trunk: "", flag: "🇶🇦" },
  { code: "KG", dial: "996", name: "Kirgisistan", trunk: "0", flag: "🇰🇬" },
  { code: "KI", dial: "686", name: "Kiribati", trunk: "0", flag: "🇰🇮" },
  { code: "CC", dial: "61", name: "Kokosinseln", trunk: "0", flag: "🇨🇨" },
  { code: "CO", dial: "57", name: "Kolumbien", trunk: "0", flag: "🇨🇴" },
  { code: "KM", dial: "269", name: "Komoren", trunk: "", flag: "🇰🇲" },
  { code: "CG", dial: "242", name: "Kongo-Brazzaville", trunk: "", flag: "🇨🇬" },
  { code: "CD", dial: "243", name: "Kongo-Kinshasa", trunk: "0", flag: "🇨🇩" },
  { code: "XK", dial: "383", name: "Kosovo", trunk: "0", flag: "🇽🇰" },
  { code: "HR", dial: "385", name: "Kroatien", trunk: "0", flag: "🇭🇷" },
  { code: "CU", dial: "53", name: "Kuba", trunk: "0", flag: "🇨🇺" },
  { code: "KW", dial: "965", name: "Kuwait", trunk: "", flag: "🇰🇼" },
  { code: "LA", dial: "856", name: "Laos", trunk: "0", flag: "🇱🇦" },
  { code: "LV", dial: "371", name: "Lettland", trunk: "", flag: "🇱🇻" },
  { code: "LB", dial: "961", name: "Libanon", trunk: "0", flag: "🇱🇧" },
  { code: "LR", dial: "231", name: "Liberia", trunk: "0", flag: "🇱🇷" },
  { code: "LY", dial: "218", name: "Libyen", trunk: "0", flag: "🇱🇾" },
  { code: "LT", dial: "370", name: "Litauen", trunk: "0", flag: "🇱🇹" },
  { code: "MY", dial: "60", name: "Malaysia", trunk: "0", flag: "🇲🇾" },
  { code: "MV", dial: "960", name: "Malediven", trunk: "", flag: "🇲🇻" },
  { code: "ML", dial: "223", name: "Mali", trunk: "", flag: "🇲🇱" },
  { code: "MH", dial: "692", name: "Marshallinseln", trunk: "1", flag: "🇲🇭" },
  { code: "MQ", dial: "596", name: "Martinique", trunk: "0", flag: "🇲🇶" },
  { code: "MR", dial: "222", name: "Mauretanien", trunk: "", flag: "🇲🇷" },
  { code: "MU", dial: "230", name: "Mauritius", trunk: "", flag: "🇲🇺" },
  { code: "YT", dial: "262", name: "Mayotte", trunk: "0", flag: "🇾🇹" },
  { code: "MX", dial: "52", name: "Mexiko", trunk: "", flag: "🇲🇽" },
  { code: "FM", dial: "691", name: "Mikronesien", trunk: "", flag: "🇫🇲" },
  { code: "MC", dial: "377", name: "Monaco", trunk: "0", flag: "🇲🇨" },
  { code: "MN", dial: "976", name: "Mongolei", trunk: "0", flag: "🇲🇳" },
  { code: "ME", dial: "382", name: "Montenegro", trunk: "0", flag: "🇲🇪" },
  { code: "MS", dial: "1", name: "Montserrat", trunk: "1", flag: "🇲🇸" },
  { code: "MM", dial: "95", name: "Myanmar", trunk: "0", flag: "🇲🇲" },
  { code: "NA", dial: "264", name: "Namibia", trunk: "0", flag: "🇳🇦" },
  { code: "NR", dial: "674", name: "Nauru", trunk: "", flag: "🇳🇷" },
  { code: "NP", dial: "977", name: "Nepal", trunk: "0", flag: "🇳🇵" },
  { code: "NC", dial: "687", name: "Neukaledonien", trunk: "", flag: "🇳🇨" },
  { code: "NI", dial: "505", name: "Nicaragua", trunk: "", flag: "🇳🇮" },
  { code: "NL", dial: "31", name: "Niederlande", trunk: "0", flag: "🇳🇱" },
  { code: "NE", dial: "227", name: "Niger", trunk: "", flag: "🇳🇪" },
  { code: "NU", dial: "683", name: "Niue", trunk: "", flag: "🇳🇺" },
  { code: "KP", dial: "850", name: "Nordkorea", trunk: "0", flag: "🇰🇵" },
  { code: "MP", dial: "1", name: "Nördliche Marianen", trunk: "1", flag: "🇲🇵" },
  { code: "MK", dial: "389", name: "Nordmazedonien", trunk: "0", flag: "🇲🇰" },
  { code: "NF", dial: "672", name: "Norfolkinsel", trunk: "", flag: "🇳🇫" },
  { code: "NO", dial: "47", name: "Norwegen", trunk: "", flag: "🇳🇴" },
  { code: "OM", dial: "968", name: "Oman", trunk: "", flag: "🇴🇲" },
  { code: "PK", dial: "92", name: "Pakistan", trunk: "0", flag: "🇵🇰" },
  { code: "PS", dial: "970", name: "Palästinensische Autonomiegebiete", trunk: "0", flag: "🇵🇸" },
  { code: "PW", dial: "680", name: "Palau", trunk: "", flag: "🇵🇼" },
  { code: "PA", dial: "507", name: "Panama", trunk: "", flag: "🇵🇦" },
  { code: "PG", dial: "675", name: "Papua-Neuguinea", trunk: "", flag: "🇵🇬" },
  { code: "PY", dial: "595", name: "Paraguay", trunk: "0", flag: "🇵🇾" },
  { code: "PE", dial: "51", name: "Peru", trunk: "0", flag: "🇵🇪" },
  { code: "PL", dial: "48", name: "Polen", trunk: "", flag: "🇵🇱" },
  { code: "PT", dial: "351", name: "Portugal", trunk: "", flag: "🇵🇹" },
  { code: "PR", dial: "1", name: "Puerto Rico", trunk: "1", flag: "🇵🇷" },
  { code: "MD", dial: "373", name: "Republik Moldau", trunk: "0", flag: "🇲🇩" },
  { code: "RE", dial: "262", name: "Réunion", trunk: "0", flag: "🇷🇪" },
  { code: "RW", dial: "250", name: "Ruanda", trunk: "0", flag: "🇷🇼" },
  { code: "RO", dial: "40", name: "Rumänien", trunk: "0", flag: "🇷🇴" },
  { code: "RU", dial: "7", name: "Russland", trunk: "8", flag: "🇷🇺" },
  { code: "SB", dial: "677", name: "Salomonen", trunk: "", flag: "🇸🇧" },
  { code: "WS", dial: "685", name: "Samoa", trunk: "", flag: "🇼🇸" },
  { code: "SM", dial: "378", name: "San Marino", trunk: "", flag: "🇸🇲" },
  { code: "ST", dial: "239", name: "São Tomé und Príncipe", trunk: "", flag: "🇸🇹" },
  { code: "SA", dial: "966", name: "Saudi-Arabien", trunk: "0", flag: "🇸🇦" },
  { code: "SE", dial: "46", name: "Schweden", trunk: "0", flag: "🇸🇪" },
  { code: "SN", dial: "221", name: "Senegal", trunk: "", flag: "🇸🇳" },
  { code: "RS", dial: "381", name: "Serbien", trunk: "0", flag: "🇷🇸" },
  { code: "SL", dial: "232", name: "Sierra Leone", trunk: "0", flag: "🇸🇱" },
  { code: "SX", dial: "1", name: "Sint Maarten", trunk: "1", flag: "🇸🇽" },
  { code: "SK", dial: "421", name: "Slowakei", trunk: "0", flag: "🇸🇰" },
  { code: "SI", dial: "386", name: "Slowenien", trunk: "0", flag: "🇸🇮" },
  { code: "HK", dial: "852", name: "Sonderverwaltungsregion Hongkong", trunk: "", flag: "🇭🇰" },
  { code: "MO", dial: "853", name: "Sonderverwaltungsregion Macau", trunk: "", flag: "🇲🇴" },
  { code: "SJ", dial: "47", name: "Spitzbergen und Jan Mayen", trunk: "", flag: "🇸🇯" },
  { code: "LK", dial: "94", name: "Sri Lanka", trunk: "0", flag: "🇱🇰" },
  { code: "BL", dial: "590", name: "St. Barthélemy", trunk: "0", flag: "🇧🇱" },
  { code: "SH", dial: "290", name: "St. Helena", trunk: "", flag: "🇸🇭" },
  { code: "KN", dial: "1", name: "St. Kitts und Nevis", trunk: "1", flag: "🇰🇳" },
  { code: "LC", dial: "1", name: "St. Lucia", trunk: "1", flag: "🇱🇨" },
  { code: "MF", dial: "590", name: "St. Martin", trunk: "0", flag: "🇲🇫" },
  { code: "PM", dial: "508", name: "St. Pierre und Miquelon", trunk: "0", flag: "🇵🇲" },
  { code: "VC", dial: "1", name: "St. Vincent und die Grenadinen", trunk: "1", flag: "🇻🇨" },
  { code: "SD", dial: "249", name: "Sudan", trunk: "0", flag: "🇸🇩" },
  { code: "KR", dial: "82", name: "Südkorea", trunk: "0", flag: "🇰🇷" },
  { code: "SS", dial: "211", name: "Südsudan", trunk: "0", flag: "🇸🇸" },
  { code: "SR", dial: "597", name: "Suriname", trunk: "", flag: "🇸🇷" },
  { code: "SY", dial: "963", name: "Syrien", trunk: "0", flag: "🇸🇾" },
  { code: "TJ", dial: "992", name: "Tadschikistan", trunk: "", flag: "🇹🇯" },
  { code: "TW", dial: "886", name: "Taiwan", trunk: "0", flag: "🇹🇼" },
  { code: "TH", dial: "66", name: "Thailand", trunk: "0", flag: "🇹🇭" },
  { code: "TL", dial: "670", name: "Timor-Leste", trunk: "", flag: "🇹🇱" },
  { code: "TG", dial: "228", name: "Togo", trunk: "", flag: "🇹🇬" },
  { code: "TK", dial: "690", name: "Tokelau", trunk: "", flag: "🇹🇰" },
  { code: "TO", dial: "676", name: "Tonga", trunk: "", flag: "🇹🇴" },
  { code: "TT", dial: "1", name: "Trinidad und Tobago", trunk: "1", flag: "🇹🇹" },
  { code: "TA", dial: "290", name: "Tristan da Cunha", trunk: "", flag: "🇹🇦" },
  { code: "TD", dial: "235", name: "Tschad", trunk: "", flag: "🇹🇩" },
  { code: "CZ", dial: "420", name: "Tschechien", trunk: "", flag: "🇨🇿" },
  { code: "TN", dial: "216", name: "Tunesien", trunk: "", flag: "🇹🇳" },
  { code: "TR", dial: "90", name: "Türkei", trunk: "0", flag: "🇹🇷" },
  { code: "TM", dial: "993", name: "Turkmenistan", trunk: "8", flag: "🇹🇲" },
  { code: "TC", dial: "1", name: "Turks- und Caicosinseln", trunk: "1", flag: "🇹🇨" },
  { code: "TV", dial: "688", name: "Tuvalu", trunk: "", flag: "🇹🇻" },
  { code: "UA", dial: "380", name: "Ukraine", trunk: "0", flag: "🇺🇦" },
  { code: "HU", dial: "36", name: "Ungarn", trunk: "06", flag: "🇭🇺" },
  { code: "UY", dial: "598", name: "Uruguay", trunk: "0", flag: "🇺🇾" },
  { code: "UZ", dial: "998", name: "Usbekistan", trunk: "", flag: "🇺🇿" },
  { code: "VU", dial: "678", name: "Vanuatu", trunk: "", flag: "🇻🇺" },
  { code: "VA", dial: "39", name: "Vatikanstadt", trunk: "", flag: "🇻🇦" },
  { code: "VE", dial: "58", name: "Venezuela", trunk: "0", flag: "🇻🇪" },
  { code: "AE", dial: "971", name: "Vereinigte Arabische Emirate", trunk: "0", flag: "🇦🇪" },
  { code: "VN", dial: "84", name: "Vietnam", trunk: "0", flag: "🇻🇳" },
  { code: "WF", dial: "681", name: "Wallis und Futuna", trunk: "", flag: "🇼🇫" },
  { code: "CX", dial: "61", name: "Weihnachtsinsel", trunk: "0", flag: "🇨🇽" },
  { code: "EH", dial: "212", name: "Westsahara", trunk: "0", flag: "🇪🇭" },
  { code: "CF", dial: "236", name: "Zentralafrikanische Republik", trunk: "", flag: "🇨🇫" },
  { code: "CY", dial: "357", name: "Zypern", trunk: "", flag: "🇨🇾" },
];

const COUNTRIES_BY_CODE = new Map(COUNTRIES.map((c) => [c.code, c]));
const MAX_CACHE = 20000;
const normalizeCache = new Map<string, string | null>();
const displayCache = new Map<string, string>();
const kindCache = new Map<string, PhoneKind>();

function cached<V>(cache: Map<string, V>, key: string, compute: () => V): V {
  const hit = cache.get(key);
  if (hit !== undefined || cache.has(key)) return hit as V;
  const value = compute();
  if (cache.size >= MAX_CACHE) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, value);
  return value;
}

export const findCountry = (code: string | null | undefined) =>
  COUNTRIES_BY_CODE.get((code ?? "").toUpperCase());

/** E.164 (+491711234567) oder null, wenn das Land unbekannt ist. */
export function normalizePhone(phone: string | null | undefined, region: string | null | undefined): string | null {
  if (!phone) return null;
  const key = `${region ?? ""}\0${phone}`;
  return cached(normalizeCache, key, () => {
    let s = phone.trim().replace(/(\+\d{1,3})\s*\(0\)/, "$1").replace(/[^\d+]/g, "");
    if (!s) return null;
    if (s.startsWith("+")) return "+" + s.replace(/\D/g, "");
    if (s.startsWith("00")) return "+" + s.slice(2);
    const c = findCountry(region);
    if (!c) return null;
    // Offizieller Rufnummernplan zuerst (weltweit); die Tabelle bleibt Rückfall für unvollständige Nummern.
    const parsed = parsePhoneNumberFromString(s, c.code as CountryCode);
    if (parsed?.isValid()) return parsed.number;
    if (c.trunk && s.startsWith(c.trunk) && !(c.trunk === "1" && s.length === 10)) {
      s = s.slice(c.trunk.length);
    } else if (s.startsWith(c.dial) && s.length > c.dial.length + 7) {
      return "+" + s;
    }
    return "+" + c.dial + s;
  });
}

/** Internationale Anzeige, nationale Gruppierung bleibt erhalten. */
export function displayPhone(phone: string | null | undefined, region: string | null | undefined): string {
  if (!phone) return "";
  const key = `${region ?? ""}\0${phone}`;
  return cached(displayCache, key, () => {
    const e164 = normalizePhone(phone, region);
    if (!e164) return phone;
    const raw = phone.trim().replace(/\s*\(0\)\s*/, " ");
    if (raw.startsWith("+")) return raw.replace(/\s+/g, " ");
    if (raw.startsWith("00")) return "+" + raw.slice(2).replace(/\s+/g, " ");
    const c = findCountry(region);
    if (!c) return e164;
    let rest = raw;
    if (c.trunk && raw.replace(/\D/g, "").startsWith(c.trunk) && e164 !== "+" + raw.replace(/\D/g, "")) {
      rest = raw.replace(new RegExp("^\\D*" + c.trunk), "");
    } else if (e164 === "+" + raw.replace(/\D/g, "")) {
      return e164;
    }
    return `+${c.dial} ${rest.replace(/^[\s\-/]+/, "")}`;
  });
}

export function whatsappUrl(phone: string | null | undefined, region: string | null | undefined, text?: string): string | null {
  const e164 = normalizePhone(phone, region);
  if (!e164) return null;
  return `https://wa.me/${e164.slice(1)}` + (text ? `?text=${encodeURIComponent(text)}` : "");
}

export const telUrl = (phone: string | null | undefined, region: string | null | undefined) => {
  const e164 = normalizePhone(phone, region);
  return e164 ? `tel:${e164}` : null;
};

export type PhoneKind = "mobile" | "landline" | "unknown";

/** Weltweite Mobil/Festnetz-Erkennung über den offiziellen Rufnummernplan (libphonenumber). */
export function phoneKind(phone: string | null | undefined, region: string | null | undefined): PhoneKind {
  const e164 = normalizePhone(phone, region);
  if (!e164) return "unknown";
  return cached(kindCache, e164, () => {
    const type = parsePhoneNumberFromString(e164)?.getType();
    if (type === "MOBILE" || type === "FIXED_LINE_OR_MOBILE") return "mobile";
    if (type === "FIXED_LINE" || type === "TOLL_FREE" || type === "SHARED_COST" || type === "PREMIUM_RATE" || type === "UAN" || type === "VOIP") return "landline";
    return "unknown";
  });
}

/** Direkter App-Sprung ohne Browser-Zwischenseite. */
export function whatsappAppUrl(phone: string | null | undefined, region: string | null | undefined, text?: string): string | null {
  const e164 = normalizePhone(phone, region);
  if (!e164) return null;
  return `whatsapp://send?phone=${e164.slice(1)}` + (text ? `&text=${encodeURIComponent(text)}` : "");
}
