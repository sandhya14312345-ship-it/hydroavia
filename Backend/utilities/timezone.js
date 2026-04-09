let functions = {};
import { DateTime } from "luxon";
let timezonelist = [
  {
    timezoneName: "Africa/Abidjan",
    timezone: "+00:00",
  },
  {
    timezoneName: "Africa/Accra",
    timezone: "+00:00",
  },
  {
    timezoneName: "Africa/Addis_Ababa",
    timezone: "+03:00",
  },
  {
    timezoneName: "Africa/Algiers",
    timezone: "+01:00",
  },
  {
    timezoneName: "Africa/Asmara",
    timezone: "+03:00",
  },
  {
    timezoneName: "Africa/Asmera",
    timezone: "+03:00",
  },
  {
    timezoneName: "Africa/Bamako",
    timezone: "+00:00",
  },
  {
    timezoneName: "Africa/Bangui",
    timezone: "+01:00",
  },
  {
    timezoneName: "Africa/Banjul",
    timezone: "+00:00",
  },
  {
    timezoneName: "Africa/Bissau",
    timezone: "+00:00",
  },
  {
    timezoneName: "Africa/Blantyre",
    timezone: "+02:00",
  },
  {
    timezoneName: "Africa/Brazzaville",
    timezone: "+01:00",
  },
  {
    timezoneName: "Africa/Bujumbura",
    timezone: "+02:00",
  },
  {
    timezoneName: "Africa/Cairo",
    timezone: "+02:00",
  },
  {
    timezoneName: "Africa/Casablanca",
    timezone: "+01:00",
  },
  {
    timezoneName: "Africa/Ceuta",
    timezone: "+01:00",
  },
  {
    timezoneName: "Africa/Conakry",
    timezone: "+00:00",
  },
  {
    timezoneName: "Africa/Dakar",
    timezone: "+00:00",
  },
  {
    timezoneName: "Africa/Dar_es_Salaam",
    timezone: "+03:00",
  },
  {
    timezoneName: "Africa/Djibouti",
    timezone: "+03:00",
  },
  {
    timezoneName: "Africa/Douala",
    timezone: "+01:00",
  },
  {
    timezoneName: "Africa/El_Aaiun",
    timezone: "+01:00",
  },
  {
    timezoneName: "Africa/Freetown",
    timezone: "+00:00",
  },
  {
    timezoneName: "Africa/Gaborone",
    timezone: "+02:00",
  },
  {
    timezoneName: "Africa/Harare",
    timezone: "+02:00",
  },
  {
    timezoneName: "Africa/Johannesburg",
    timezone: "+02:00",
  },
  {
    timezoneName: "Africa/Juba",
    timezone: "+02:00",
  },
  {
    timezoneName: "Africa/Kampala",
    timezone: "+03:00",
  },
  {
    timezoneName: "Africa/Khartoum",
    timezone: "+02:00",
  },
  {
    timezoneName: "Africa/Kigali",
    timezone: "+02:00",
  },
  {
    timezoneName: "Africa/Kinshasa",
    timezone: "+01:00",
  },
  {
    timezoneName: "Africa/Lagos",
    timezone: "+01:00",
  },
  {
    timezoneName: "Africa/Libreville",
    timezone: "+01:00",
  },
  {
    timezoneName: "Africa/Lome",
    timezone: "+00:00",
  },
  {
    timezoneName: "Africa/Luanda",
    timezone: "+01:00",
  },
  {
    timezoneName: "Africa/Lubumbashi",
    timezone: "+02:00",
  },
  {
    timezoneName: "Africa/Lusaka",
    timezone: "+02:00",
  },
  {
    timezoneName: "Africa/Malabo",
    timezone: "+01:00",
  },
  {
    timezoneName: "Africa/Maputo",
    timezone: "+02:00",
  },
  {
    timezoneName: "Africa/Maseru",
    timezone: "+02:00",
  },
  {
    timezoneName: "Africa/Mbabane",
    timezone: "+02:00",
  },
  {
    timezoneName: "Africa/Mogadishu",
    timezone: "+03:00",
  },
  {
    timezoneName: "Africa/Monrovia",
    timezone: "+00:00",
  },
  {
    timezoneName: "Africa/Nairobi",
    timezone: "+03:00",
  },
  {
    timezoneName: "Africa/Ndjamena",
    timezone: "+01:00",
  },
  {
    timezoneName: "Africa/Niamey",
    timezone: "+01:00",
  },
  {
    timezoneName: "Africa/Nouakchott",
    timezone: "+00:00",
  },
  {
    timezoneName: "Africa/Ouagadougou",
    timezone: "+00:00",
  },
  {
    timezoneName: "Africa/Porto-Novo",
    timezone: "+01:00",
  },
  {
    timezoneName: "Africa/Sao_Tome",
    timezone: "+00:00",
  },
  {
    timezoneName: "Africa/Timbuktu",
    timezone: "+00:00",
  },
  {
    timezoneName: "Africa/Tripoli",
    timezone: "+02:00",
  },
  {
    timezoneName: "Africa/Tunis",
    timezone: "+01:00",
  },
  {
    timezoneName: "Africa/Windhoek",
    timezone: "+02:00",
  },
  {
    timezoneName: "America/Adak",
    timezone: "−10:00",
  },
  {
    timezoneName: "America/Anchorage",
    timezone: "−09:00",
  },
  {
    timezoneName: "America/Anguilla",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Antigua",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Araguaina",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Argentina/Buenos_Aires",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Argentina/Catamarca",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Argentina/ComodRivadavia",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Argentina/Cordoba",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Argentina/Jujuy",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Argentina/La_Rioja",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Argentina/Mendoza",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Argentina/Rio_Gallegos",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Argentina/Salta",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Argentina/San_Juan",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Argentina/San_Luis",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Argentina/Tucuman",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Argentina/Ushuaia",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Aruba",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Asuncion",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Atikokan",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Atka",
    timezone: "−10:00",
  },
  {
    timezoneName: "America/Bahia",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Bahia_Banderas",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Barbados",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Belem",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Belize",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Blanc-Sablon",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Boa_Vista",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Bogota",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Boise",
    timezone: "−07:00",
  },
  {
    timezoneName: "America/Buenos_Aires",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Cambridge_Bay",
    timezone: "−07:00",
  },
  {
    timezoneName: "America/Campo_Grande",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Cancun",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Caracas",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Catamarca",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Cayenne",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Cayman",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Chicago",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Chihuahua",
    timezone: "−07:00",
  },
  {
    timezoneName: "America/Coral_Harbour",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Cordoba",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Costa_Rica",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Creston",
    timezone: "−07:00",
  },
  {
    timezoneName: "America/Cuiaba",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Curacao",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Danmarkshavn",
    timezone: "+00:00",
  },
  {
    timezoneName: "America/Dawson",
    timezone: "−07:00",
  },
  {
    timezoneName: "America/Dawson_Creek",
    timezone: "−07:00",
  },
  {
    timezoneName: "America/Denver",
    timezone: "−07:00",
  },
  {
    timezoneName: "America/Detroit",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Dominica",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Edmonton",
    timezone: "−07:00",
  },
  {
    timezoneName: "America/Eirunepe",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/El_Salvador",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Ensenada",
    timezone: "−08:00",
  },
  {
    timezoneName: "America/Fort_Nelson",
    timezone: "−07:00",
  },
  {
    timezoneName: "America/Fort_Wayne",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Fortaleza",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Glace_Bay",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Godthab",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Goose_Bay",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Grand_Turk",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Grenada",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Guadeloupe",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Guatemala",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Guayaquil",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Guyana",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Halifax",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Havana",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Hermosillo",
    timezone: "−07:00",
  },
  {
    timezoneName: "America/Indiana/Indianapolis",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Indiana/Knox",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Indiana/Marengo",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Indiana/Petersburg",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Indiana/Tell_City",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Indiana/Vevay",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Indiana/Vincennes",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Indiana/Winamac",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Indianapolis",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Inuvik",
    timezone: "−07:00",
  },
  {
    timezoneName: "America/Iqaluit",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Jamaica",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Jujuy",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Juneau",
    timezone: "−09:00",
  },
  {
    timezoneName: "America/Kentucky/Louisville",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Kentucky/Monticello",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Knox_IN",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Kralendijk",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/La_Paz",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Lima",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Los_Angeles",
    timezone: "−08:00",
  },
  {
    timezoneName: "America/Louisville",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Lower_Princes",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Maceio",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Managua",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Manaus",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Marigot",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Martinique",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Matamoros",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Mazatlan",
    timezone: "−07:00",
  },
  {
    timezoneName: "America/Mendoza",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Menominee",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Merida",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Metlakatla",
    timezone: "−09:00",
  },
  {
    timezoneName: "America/Mexico_City",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Miquelon",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Moncton",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Monterrey",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Montevideo",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Montreal",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Montserrat",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Nassau",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/New_York",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Nipigon",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Nome",
    timezone: "−09:00",
  },
  {
    timezoneName: "America/Noronha",
    timezone: "−02:00",
  },
  {
    timezoneName: "America/North_Dakota/Beulah",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/North_Dakota/Center",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/North_Dakota/New_Salem",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Nuuk",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Ojinaga",
    timezone: "−07:00",
  },
  {
    timezoneName: "America/Panama",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Pangnirtung",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Paramaribo",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Phoenix",
    timezone: "−07:00",
  },
  {
    timezoneName: "America/Port-au-Prince",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Port_of_Spain",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Porto_Acre",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Porto_Velho",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Puerto_Rico",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Punta_Arenas",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Rainy_River",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Rankin_Inlet",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Recife",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Regina",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Resolute",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Rio_Branco",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Rosario",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Santa_Isabel",
    timezone: "−08:00",
  },
  {
    timezoneName: "America/Santarem",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Santiago",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Santo_Domingo",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Sao_Paulo",
    timezone: "−03:00",
  },
  {
    timezoneName: "America/Scoresbysund",
    timezone: "−01:00",
  },
  {
    timezoneName: "America/Shiprock",
    timezone: "−07:00",
  },
  {
    timezoneName: "America/Sitka",
    timezone: "−09:00",
  },
  {
    timezoneName: "America/St_Barthelemy",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/St_Johns",
    timezone: "−03:30",
  },
  {
    timezoneName: "America/St_Kitts",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/St_Lucia",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/St_Thomas",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/St_Vincent",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Swift_Current",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Tegucigalpa",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Thule",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Thunder_Bay",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Tijuana",
    timezone: "−08:00",
  },
  {
    timezoneName: "America/Toronto",
    timezone: "−05:00",
  },
  {
    timezoneName: "America/Tortola",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Vancouver",
    timezone: "−08:00",
  },
  {
    timezoneName: "America/Virgin",
    timezone: "−04:00",
  },
  {
    timezoneName: "America/Whitehorse",
    timezone: "−07:00",
  },
  {
    timezoneName: "America/Winnipeg",
    timezone: "−06:00",
  },
  {
    timezoneName: "America/Yakutat",
    timezone: "−09:00",
  },
  {
    timezoneName: "America/Yellowknife",
    timezone: "−07:00",
  },
  {
    timezoneName: "Antarctica/Casey",
    timezone: "+11:00",
  },
  {
    timezoneName: "Antarctica/Davis",
    timezone: "+07:00",
  },
  {
    timezoneName: "Antarctica/DumontDUrville",
    timezone: "+10:00",
  },
  {
    timezoneName: "Antarctica/Macquarie",
    timezone: "+10:00",
  },
  {
    timezoneName: "Antarctica/Mawson",
    timezone: "+05:00",
  },
  {
    timezoneName: "Antarctica/McMurdo",
    timezone: "+12:00",
  },
  {
    timezoneName: "Antarctica/Palmer",
    timezone: "−03:00",
  },
  {
    timezoneName: "Antarctica/Rothera",
    timezone: "−03:00",
  },
  {
    timezoneName: "Antarctica/South_Pole",
    timezone: "+12:00",
  },
  {
    timezoneName: "Antarctica/Syowa",
    timezone: "+03:00",
  },
  {
    timezoneName: "Antarctica/Troll",
    timezone: "+00:00",
  },
  {
    timezoneName: "Antarctica/Vostok",
    timezone: "+06:00",
  },
  {
    timezoneName: "Arctic/Longyearbyen",
    timezone: "+01:00",
  },
  {
    timezoneName: "Asia/Aden",
    timezone: "+03:00",
  },
  {
    timezoneName: "Asia/Almaty",
    timezone: "+06:00",
  },
  {
    timezoneName: "Asia/Amman",
    timezone: "+02:00",
  },
  {
    timezoneName: "Asia/Anadyr",
    timezone: "+12:00",
  },
  {
    timezoneName: "Asia/Aqtau",
    timezone: "+05:00",
  },
  {
    timezoneName: "Asia/Aqtobe",
    timezone: "+05:00",
  },
  {
    timezoneName: "Asia/Ashgabat",
    timezone: "+05:00",
  },
  {
    timezoneName: "Asia/Ashkhabad",
    timezone: "+05:00",
  },
  {
    timezoneName: "Asia/Atyrau",
    timezone: "+05:00",
  },
  {
    timezoneName: "Asia/Baghdad",
    timezone: "+03:00",
  },
  {
    timezoneName: "Asia/Bahrain",
    timezone: "+03:00",
  },
  {
    timezoneName: "Asia/Baku",
    timezone: "+04:00",
  },
  {
    timezoneName: "Asia/Bangkok",
    timezone: "+07:00",
  },
  {
    timezoneName: "Asia/Barnaul",
    timezone: "+07:00",
  },
  {
    timezoneName: "Asia/Beirut",
    timezone: "+02:00",
  },
  {
    timezoneName: "Asia/Bishkek",
    timezone: "+06:00",
  },
  {
    timezoneName: "Asia/Brunei",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Chita",
    timezone: "+09:00",
  },
  {
    timezoneName: "Asia/Choibalsan",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Chongqing",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Chungking",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Colombo",
    timezone: "+05:30",
  },
  {
    timezoneName: "Asia/Dacca",
    timezone: "+06:00",
  },
  {
    timezoneName: "Asia/Damascus",
    timezone: "+02:00",
  },
  {
    timezoneName: "Asia/Dhaka",
    timezone: "+06:00",
  },
  {
    timezoneName: "Asia/Dili",
    timezone: "+09:00",
  },
  {
    timezoneName: "Asia/Dubai",
    timezone: "+04:00",
  },
  {
    timezoneName: "Asia/Dushanbe",
    timezone: "+05:00",
  },
  {
    timezoneName: "Asia/Famagusta",
    timezone: "+02:00",
  },
  {
    timezoneName: "Asia/Gaza",
    timezone: "+02:00",
  },
  {
    timezoneName: "Asia/Harbin",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Hebron",
    timezone: "+02:00",
  },
  {
    timezoneName: "Asia/Ho_Chi_Minh",
    timezone: "+07:00",
  },
  {
    timezoneName: "Asia/Hong_Kong",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Hovd",
    timezone: "+07:00",
  },
  {
    timezoneName: "Asia/Irkutsk",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Istanbul",
    timezone: "+03:00",
  },
  {
    timezoneName: "Asia/Jakarta",
    timezone: "+07:00",
  },
  {
    timezoneName: "Asia/Jayapura",
    timezone: "+09:00",
  },
  {
    timezoneName: "Asia/Jerusalem",
    timezone: "+02:00",
  },
  {
    timezoneName: "Asia/Kabul",
    timezone: "+04:30",
  },
  {
    timezoneName: "Asia/Kamchatka",
    timezone: "+12:00",
  },
  {
    timezoneName: "Asia/Karachi",
    timezone: "+05:00",
  },
  {
    timezoneName: "Asia/Kashgar",
    timezone: "+06:00",
  },
  {
    timezoneName: "Asia/Kathmandu",
    timezone: "+05:45",
  },
  {
    timezoneName: "Asia/Katmandu",
    timezone: "+05:45",
  },
  {
    timezoneName: "Asia/Khandyga",
    timezone: "+09:00",
  },
  {
    timezoneName: "Asia/Kolkata",
    timezone: "+05:30",
  },
  {
    timezoneName: "Asia/Krasnoyarsk",
    timezone: "+07:00",
  },
  {
    timezoneName: "Asia/Kuala_Lumpur",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Kuching",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Kuwait",
    timezone: "+03:00",
  },
  {
    timezoneName: "Asia/Macao",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Macau",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Magadan",
    timezone: "+11:00",
  },
  {
    timezoneName: "Asia/Makassar",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Manila",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Muscat",
    timezone: "+04:00",
  },
  {
    timezoneName: "Asia/Nicosia",
    timezone: "+02:00",
  },
  {
    timezoneName: "Asia/Novokuznetsk",
    timezone: "+07:00",
  },
  {
    timezoneName: "Asia/Novosibirsk",
    timezone: "+07:00",
  },
  {
    timezoneName: "Asia/Omsk",
    timezone: "+06:00",
  },
  {
    timezoneName: "Asia/Oral",
    timezone: "+05:00",
  },
  {
    timezoneName: "Asia/Phnom_Penh",
    timezone: "+07:00",
  },
  {
    timezoneName: "Asia/Pontianak",
    timezone: "+07:00",
  },
  {
    timezoneName: "Asia/Pyongyang",
    timezone: "+09:00",
  },
  {
    timezoneName: "Asia/Qatar",
    timezone: "+03:00",
  },
  {
    timezoneName: "Asia/Qostanay",
    timezone: "+06:00",
  },
  {
    timezoneName: "Asia/Qyzylorda",
    timezone: "+05:00",
  },
  {
    timezoneName: "Asia/Rangoon",
    timezone: "+06:30",
  },
  {
    timezoneName: "Asia/Riyadh",
    timezone: "+03:00",
  },
  {
    timezoneName: "Asia/Saigon",
    timezone: "+07:00",
  },
  {
    timezoneName: "Asia/Sakhalin",
    timezone: "+11:00",
  },
  {
    timezoneName: "Asia/Samarkand",
    timezone: "+05:00",
  },
  {
    timezoneName: "Asia/Seoul",
    timezone: "+09:00",
  },
  {
    timezoneName: "Asia/Shanghai",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Singapore",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Srednekolymsk",
    timezone: "+11:00",
  },
  {
    timezoneName: "Asia/Taipei",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Tashkent",
    timezone: "+05:00",
  },
  {
    timezoneName: "Asia/Tbilisi",
    timezone: "+04:00",
  },
  {
    timezoneName: "Asia/Tehran",
    timezone: "+03:30",
  },
  {
    timezoneName: "Asia/Tel_Aviv",
    timezone: "+02:00",
  },
  {
    timezoneName: "Asia/Thimbu",
    timezone: "+06:00",
  },
  {
    timezoneName: "Asia/Thimphu",
    timezone: "+06:00",
  },
  {
    timezoneName: "Asia/Tokyo",
    timezone: "+09:00",
  },
  {
    timezoneName: "Asia/Tomsk",
    timezone: "+07:00",
  },
  {
    timezoneName: "Asia/Ujung_Pandang",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Ulaanbaatar",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Ulan_Bator",
    timezone: "+08:00",
  },
  {
    timezoneName: "Asia/Urumqi",
    timezone: "+06:00",
  },
  {
    timezoneName: "Asia/Ust-Nera",
    timezone: "+10:00",
  },
  {
    timezoneName: "Asia/Vientiane",
    timezone: "+07:00",
  },
  {
    timezoneName: "Asia/Vladivostok",
    timezone: "+10:00",
  },
  {
    timezoneName: "Asia/Yakutsk",
    timezone: "+09:00",
  },
  {
    timezoneName: "Asia/Yangon",
    timezone: "+06:30",
  },
  {
    timezoneName: "Asia/Yekaterinburg",
    timezone: "+05:00",
  },
  {
    timezoneName: "Asia/Yerevan",
    timezone: "+04:00",
  },
  {
    timezoneName: "Atlantic/Azores",
    timezone: "−01:00",
  },
  {
    timezoneName: "Atlantic/Bermuda",
    timezone: "−04:00",
  },
  {
    timezoneName: "Atlantic/Canary",
    timezone: "+00:00",
  },
  {
    timezoneName: "Atlantic/Cape_Verde",
    timezone: "−01:00",
  },
  {
    timezoneName: "Atlantic/Faeroe",
    timezone: "+00:00",
  },
  {
    timezoneName: "Atlantic/Faroe",
    timezone: "+00:00",
  },
  {
    timezoneName: "Atlantic/Jan_Mayen",
    timezone: "+01:00",
  },
  {
    timezoneName: "Atlantic/Madeira",
    timezone: "+00:00",
  },
  {
    timezoneName: "Atlantic/Reykjavik",
    timezone: "+00:00",
  },
  {
    timezoneName: "Atlantic/South_Georgia",
    timezone: "−02:00",
  },
  {
    timezoneName: "Atlantic/St_Helena",
    timezone: "+00:00",
  },
  {
    timezoneName: "Atlantic/Stanley",
    timezone: "−03:00",
  },
  {
    timezoneName: "Australia/ACT",
    timezone: "+10:00",
  },
  {
    timezoneName: "Australia/Adelaide",
    timezone: "+09:30",
  },
  {
    timezoneName: "Australia/Brisbane",
    timezone: "+10:00",
  },
  {
    timezoneName: "Australia/Broken_Hill",
    timezone: "+09:30",
  },
  {
    timezoneName: "Australia/Canberra",
    timezone: "+10:00",
  },
  {
    timezoneName: "Australia/Currie",
    timezone: "+10:00",
  },
  {
    timezoneName: "Australia/Darwin",
    timezone: "+09:30",
  },
  {
    timezoneName: "Australia/Eucla",
    timezone: "+08:45",
  },
  {
    timezoneName: "Australia/Hobart",
    timezone: "+10:00",
  },
  {
    timezoneName: "Australia/LHI",
    timezone: "+10:30",
  },
  {
    timezoneName: "Australia/Lindeman",
    timezone: "+10:00",
  },
  {
    timezoneName: "Australia/Lord_Howe",
    timezone: "+10:30",
  },
  {
    timezoneName: "Australia/Melbourne",
    timezone: "+10:00",
  },
  {
    timezoneName: "Australia/North",
    timezone: "+09:30",
  },
  {
    timezoneName: "Australia/NSW",
    timezone: "+10:00",
  },
  {
    timezoneName: "Australia/Perth",
    timezone: "+08:00",
  },
  {
    timezoneName: "Australia/Queensland",
    timezone: "+10:00",
  },
  {
    timezoneName: "Australia/South",
    timezone: "+09:30",
  },
  {
    timezoneName: "Australia/Sydney",
    timezone: "+10:00",
  },
  {
    timezoneName: "Australia/Tasmania",
    timezone: "+10:00",
  },
  {
    timezoneName: "Australia/Victoria",
    timezone: "+10:00",
  },
  {
    timezoneName: "Australia/West",
    timezone: "+08:00",
  },
  {
    timezoneName: "Australia/Yancowinna",
    timezone: "+09:30",
  },
  {
    timezoneName: "Brazil/Acre",
    timezone: "−05:00",
  },
  {
    timezoneName: "Brazil/DeNoronha",
    timezone: "−02:00",
  },
  {
    timezoneName: "Brazil/East",
    timezone: "−03:00",
  },
  {
    timezoneName: "Brazil/West",
    timezone: "−04:00",
  },
  {
    timezoneName: "Canada/Atlantic",
    timezone: "−04:00",
  },
  {
    timezoneName: "Canada/Central",
    timezone: "−06:00",
  },
  {
    timezoneName: "Canada/Eastern",
    timezone: "−05:00",
  },
  {
    timezoneName: "Canada/Mountain",
    timezone: "−07:00",
  },
  {
    timezoneName: "Canada/Newfoundland",
    timezone: "−03:30",
  },
  {
    timezoneName: "Canada/Pacific",
    timezone: "−08:00",
  },
  {
    timezoneName: "Canada/Saskatchewan",
    timezone: "−06:00",
  },
  {
    timezoneName: "Canada/Yukon",
    timezone: "−07:00",
  },
  {
    timezoneName: "CET",
    timezone: "+01:00",
  },
  {
    timezoneName: "Chile/Continental",
    timezone: "−04:00",
  },
  {
    timezoneName: "Chile/EasterIsland",
    timezone: "−06:00",
  },
  {
    timezoneName: "CST6CDT",
    timezone: "−06:00",
  },
  {
    timezoneName: "Cuba",
    timezone: "−05:00",
  },
  {
    timezoneName: "Egypt",
    timezone: "+02:00",
  },
  {
    timezoneName: "Eire",
    timezone: "+01:00",
  },
  {
    timezoneName: "Etc/Greenwich",
    timezone: "+00:00",
  },
  {
    timezoneName: "Etc/UCT",
    timezone: "+00:00",
  },
  {
    timezoneName: "Etc/Universal",
    timezone: "+00:00",
  },
  {
    timezoneName: "Etc/UTC",
    timezone: "+00:00",
  },
  {
    timezoneName: "Etc/Zulu",
    timezone: "+00:00",
  },
  {
    timezoneName: "Europe/Amsterdam",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Andorra",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Astrakhan",
    timezone: "+04:00",
  },
  {
    timezoneName: "Europe/Athens",
    timezone: "+02:00",
  },
  {
    timezoneName: "Europe/Belfast",
    timezone: "+00:00",
  },
  {
    timezoneName: "Europe/Belgrade",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Berlin",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Bratislava",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Brussels",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Bucharest",
    timezone: "+02:00",
  },
  {
    timezoneName: "Europe/Budapest",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Busingen",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Chisinau",
    timezone: "+02:00",
  },
  {
    timezoneName: "Europe/Copenhagen",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Dublin",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Gibraltar",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Guernsey",
    timezone: "+00:00",
  },
  {
    timezoneName: "Europe/Helsinki",
    timezone: "+02:00",
  },
  {
    timezoneName: "Europe/Isle_of_Man",
    timezone: "+00:00",
  },
  {
    timezoneName: "Europe/Istanbul",
    timezone: "+03:00",
  },
  {
    timezoneName: "Europe/Jersey",
    timezone: "+00:00",
  },
  {
    timezoneName: "Europe/Kaliningrad",
    timezone: "+02:00",
  },
  {
    timezoneName: "Europe/Kiev",
    timezone: "+02:00",
  },
  {
    timezoneName: "Europe/Kirov",
    timezone: "+03:00",
  },
  {
    timezoneName: "Europe/Lisbon",
    timezone: "+00:00",
  },
  {
    timezoneName: "Europe/Ljubljana",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/London",
    timezone: "+00:00",
  },
  {
    timezoneName: "Europe/Luxembourg",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Madrid",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Malta",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Mariehamn",
    timezone: "+02:00",
  },
  {
    timezoneName: "Europe/Minsk",
    timezone: "+03:00",
  },
  {
    timezoneName: "Europe/Monaco",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Moscow",
    timezone: "+03:00",
  },
  {
    timezoneName: "Europe/Nicosia",
    timezone: "+02:00",
  },
  {
    timezoneName: "Europe/Oslo",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Paris",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Podgorica",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Prague",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Riga",
    timezone: "+02:00",
  },
  {
    timezoneName: "Europe/Rome",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Samara",
    timezone: "+04:00",
  },
  {
    timezoneName: "Europe/San_Marino",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Sarajevo",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Saratov",
    timezone: "+04:00",
  },
  {
    timezoneName: "Europe/Simferopol",
    timezone: "+03:00",
  },
  {
    timezoneName: "Europe/Skopje",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Sofia",
    timezone: "+02:00",
  },
  {
    timezoneName: "Europe/Stockholm",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Tallinn",
    timezone: "+02:00",
  },
  {
    timezoneName: "Europe/Tirane",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Tiraspol",
    timezone: "+02:00",
  },
  {
    timezoneName: "Europe/Ulyanovsk",
    timezone: "+04:00",
  },
  {
    timezoneName: "Europe/Uzhgorod",
    timezone: "+02:00",
  },
  {
    timezoneName: "Europe/Vaduz",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Vatican",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Vienna",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Vilnius",
    timezone: "+02:00",
  },
  {
    timezoneName: "Europe/Volgograd",
    timezone: "+03:00",
  },
  {
    timezoneName: "Europe/Warsaw",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Zagreb",
    timezone: "+01:00",
  },
  {
    timezoneName: "Europe/Zaporozhye",
    timezone: "+02:00",
  },
  {
    timezoneName: "Europe/Zurich",
    timezone: "+01:00",
  },
  {
    timezoneName: "Hongkong",
    timezone: "+08:00",
  },
  {
    timezoneName: "Iceland",
    timezone: "+00:00",
  },
  {
    timezoneName: "Indian/Antananarivo",
    timezone: "+03:00",
  },
  {
    timezoneName: "Indian/Chagos",
    timezone: "+06:00",
  },
  {
    timezoneName: "Indian/Christmas",
    timezone: "+07:00",
  },
  {
    timezoneName: "Indian/Cocos",
    timezone: "+06:30",
  },
  {
    timezoneName: "Indian/Comoro",
    timezone: "+03:00",
  },
  {
    timezoneName: "Indian/Kerguelen",
    timezone: "+05:00",
  },
  {
    timezoneName: "Indian/Mahe",
    timezone: "+04:00",
  },
  {
    timezoneName: "Indian/Maldives",
    timezone: "+05:00",
  },
  {
    timezoneName: "Indian/Mauritius",
    timezone: "+04:00",
  },
  {
    timezoneName: "Indian/Mayotte",
    timezone: "+03:00",
  },
  {
    timezoneName: "Indian/Reunion",
    timezone: "+04:00",
  },
  {
    timezoneName: "Iran",
    timezone: "+03:30",
  },
  {
    timezoneName: "Israel",
    timezone: "+02:00",
  },
  {
    timezoneName: "Jamaica",
    timezone: "−05:00",
  },
  {
    timezoneName: "Japan",
    timezone: "+09:00",
  },
  {
    timezoneName: "Kwajalein",
    timezone: "+12:00",
  },
  {
    timezoneName: "Libya",
    timezone: "+02:00",
  },
  {
    timezoneName: "MET",
    timezone: "+01:00",
  },
  {
    timezoneName: "Mexico/BajaNorte",
    timezone: "−08:00",
  },
  {
    timezoneName: "Mexico/BajaSur",
    timezone: "−07:00",
  },
  {
    timezoneName: "Mexico/General",
    timezone: "−06:00",
  },
  {
    timezoneName: "Navajo",
    timezone: "−07:00",
  },
  {
    timezoneName: "Pacific/Apia",
    timezone: "+13:00",
  },
  {
    timezoneName: "Pacific/Auckland",
    timezone: "+12:00",
  },
  {
    timezoneName: "Pacific/Bougainville",
    timezone: "+11:00",
  },
  {
    timezoneName: "Pacific/Chatham",
    timezone: "+12:45",
  },
  {
    timezoneName: "Pacific/Chuuk",
    timezone: "+10:00",
  },
  {
    timezoneName: "Pacific/Easter",
    timezone: "−06:00",
  },
  {
    timezoneName: "Pacific/Efate",
    timezone: "+11:00",
  },
  {
    timezoneName: "Pacific/Enderbury",
    timezone: "+13:00",
  },
  {
    timezoneName: "Pacific/Fakaofo",
    timezone: "+13:00",
  },
  {
    timezoneName: "Pacific/Funafuti",
    timezone: "+12:00",
  },
  {
    timezoneName: "Pacific/Galapagos",
    timezone: "−06:00",
  },
  {
    timezoneName: "Pacific/Gambier",
    timezone: "−09:00",
  },
  {
    timezoneName: "Pacific/Guadalcanal",
    timezone: "+11:00",
  },
  {
    timezoneName: "Pacific/Guam",
    timezone: "+10:00",
  },
  {
    timezoneName: "Pacific/Honolulu",
    timezone: "−10:00",
  },
  {
    timezoneName: "Pacific/Johnston",
    timezone: "−10:00",
  },
  {
    timezoneName: "Pacific/Kiritimati",
    timezone: "+14:00",
  },
  {
    timezoneName: "Pacific/Kosrae",
    timezone: "+11:00",
  },
  {
    timezoneName: "Pacific/Kwajalein",
    timezone: "+12:00",
  },
  {
    timezoneName: "Pacific/Majuro",
    timezone: "+12:00",
  },
  {
    timezoneName: "Pacific/Marquesas",
    timezone: "−09:30",
  },
  {
    timezoneName: "Pacific/Midway",
    timezone: "−11:00",
  },
  {
    timezoneName: "Pacific/Nauru",
    timezone: "+12:00",
  },
  {
    timezoneName: "Pacific/Niue",
    timezone: "−11:00",
  },
  {
    timezoneName: "Pacific/Norfolk",
    timezone: "+11:00",
  },
  {
    timezoneName: "Pacific/Noumea",
    timezone: "+11:00",
  },
  {
    timezoneName: "Pacific/Pago_Pago",
    timezone: "−11:00",
  },
  {
    timezoneName: "Pacific/Palau",
    timezone: "+09:00",
  },
  {
    timezoneName: "Pacific/Pitcairn",
    timezone: "−08:00",
  },
  {
    timezoneName: "Pacific/Pohnpei",
    timezone: "+11:00",
  },
  {
    timezoneName: "Pacific/Ponape",
    timezone: "+11:00",
  },
  {
    timezoneName: "Pacific/Port_Moresby",
    timezone: "+10:00",
  },
  {
    timezoneName: "Pacific/Rarotonga",
    timezone: "−10:00",
  },
  {
    timezoneName: "Pacific/Saipan",
    timezone: "+10:00",
  },
  {
    timezoneName: "Pacific/Samoa",
    timezone: "−11:00",
  },
  {
    timezoneName: "Pacific/Tahiti",
    timezone: "−10:00",
  },
  {
    timezoneName: "Pacific/Tarawa",
    timezone: "+12:00",
  },
  {
    timezoneName: "Pacific/Tongatapu",
    timezone: "+13:00",
  },
  {
    timezoneName: "Pacific/Truk",
    timezone: "+10:00",
  },
  {
    timezoneName: "Pacific/Wake",
    timezone: "+12:00",
  },
  {
    timezoneName: "Pacific/Wallis",
    timezone: "+12:00",
  },
  {
    timezoneName: "Pacific/Yap",
    timezone: "+10:00",
  },
  {
    timezoneName: "Poland",
    timezone: "+01:00",
  },
  {
    timezoneName: "Portugal",
    timezone: "+00:00",
  },
  {
    timezoneName: "Singapore",
    timezone: "+08:00",
  },
  {
    timezoneName: "Turkey",
    timezone: "+03:00",
  },
  {
    timezoneName: "US/Alaska",
    timezone: "−09:00",
  },
  {
    timezoneName: "US/Aleutian",
    timezone: "−10:00",
  },
  {
    timezoneName: "US/Arizona",
    timezone: "−07:00",
  },
  {
    timezoneName: "US/Central",
    timezone: "−06:00",
  },
  {
    timezoneName: "US/East-Indiana",
    timezone: "−05:00",
  },
  {
    timezoneName: "US/Eastern",
    timezone: "−05:00",
  },
  {
    timezoneName: "US/Hawaii",
    timezone: "−10:00",
  },
  {
    timezoneName: "US/Indiana-Starke",
    timezone: "−06:00",
  },
  {
    timezoneName: "US/Michigan",
    timezone: "−05:00",
  },
  {
    timezoneName: "US/Mountain",
    timezone: "−07:00",
  },
  {
    timezoneName: "US/Pacific",
    timezone: "−08:00",
  },
  {
    timezoneName: "Etc/GMT+12",
    timezone: "−12:00",
  },{
    timezoneName: "Etc/GMT",
    timezone: "+00:00",
  },{
    timezoneName: "Pacific/Fiji",
    timezone: "+12:00",
  }
];

let newTimzonelist=[
  {value: 'Pacific/Midway', label: '(GMT-11:00) Midway Island, Samoa', offset: -11, abbrev: 'SST', altName: 'Samoa Standard Time'},
  {value: 'Pacific/Honolulu', label: '(GMT-10:00) Hawaii', offset: -10, abbrev: 'HAST', altName: 'Hawaii-Aleutian Standard Time'},
  {value: 'America/Juneau', label: '(GMT-8:00) Alaska', offset: -8, abbrev: 'AKDT', altName: 'Alaska Daylight Time'},
  {value: 'America/Dawson', label: '(GMT-7:00) Dawson, Yukon', offset: -7, abbrev: 'MST', altName: 'Mountain Standard Time'},
  {value: 'America/Phoenix', label: '(GMT-7:00) Arizona', offset: -7, abbrev: 'MST', altName: 'Mountain Standard Time'},
  {value: 'America/Tijuana', label: '(GMT-7:00) Tijuana', offset: -7, abbrev: 'PDT', altName: 'Pacific Daylight Time'},
  {value: 'America/Los_Angeles', label: '(GMT-7:00) Pacific Time', offset: -7, abbrev: 'PDT', altName: 'Pacific Daylight Time'}, 
  {value: 'America/Boise', label: '(GMT-6:00) Mountain Time', offset: -6, abbrev: 'MDT', altName: 'Mountain Daylight Time'},
  {value: 'America/Chihuahua', label: '(GMT-6:00) Chihuahua, La Paz, Mazatlan', offset: -6, abbrev: 'HNPMX', altName: 'Mexican Pacific Standard Time'},
  {value: 'America/Regina', label: '(GMT-6:00) Saskatchewan', offset: -6, abbrev: 'CST', altName: 'Central Standard Time'},
  {value: 'America/Mexico_City', label: '(GMT-6:00) Guadalajara, Mexico City, Monterrey', offset: -6, abbrev: 'CST', altName: 'Central Mexico Standard Time'},
  {value: 'America/Belize', label: '(GMT-6:00) Central America', offset: -6, abbrev: 'CST', altName: 'Central Standard Time'},
  {value: 'America/Chicago', label: '(GMT-5:00) Central Time', offset: -5, abbrev: 'CDT', altName: 'Central Daylight Time'}, 
  {value: 'America/Bogota', label: '(GMT-5:00) Bogota, Lima, Quito', offset: -5, abbrev: 'COT', altName: 'Colombia Standard Time'},
  {value: 'America/Detroit', label: '(GMT-4:00) Eastern Time', offset: -4, abbrev: 'EDT', altName: 'Eastern Daylight Time'},
  {value: 'America/Caracas', label: '(GMT-4:00) Caracas, La Paz', offset: -4, abbrev: 'VET', altName: 'Venezuela Standard Time'},
  {value: 'America/Santiago', label: '(GMT-4:00) Santiago', offset: -4, abbrev: 'CLT', altName: 'Chile Standard Time'},
  {value: 'America/Sao_Paulo', label: '(GMT-3:00) Brasilia', offset: -3, abbrev: 'BRT', altName: 'Brasilia Standard Time'},
  {value: 'America/Montevideo', label: '(GMT-3:00) Montevideo', offset: -3, abbrev: 'UYT', altName: 'Uruguay Standard Time'},
  {value: 'America/Argentina/Buenos_Aires', label: '(GMT-3:00) Buenos Aires, Georgetown', offset: -3, abbrev: 'ART', altName: 'Argentina Standard Time'},
  {value: 'America/St_Johns', label: '(GMT-2:30) Newfoundland and Labrador', offset: -2.5, abbrev: 'HETN', altName: 'Newfoundland Daylight Time'},
  {value: 'America/Godthab', label: '(GMT-2:00) Greenland', offset: -2, abbrev: 'WGST', altName: 'West Greenland Summer Time'},
  {value: 'Atlantic/Cape_Verde', label: '(GMT-1:00) Cape Verde Islands', offset: -1, abbrev: 'CVT', altName: 'Cape Verde Standard Time'},
  {value: 'Atlantic/Azores', label: '(GMT+0:00) Azores', offset: 0, abbrev: 'AZOST', altName: 'Azores Summer Time'},
  {value: 'Etc/GMT', label: '(GMT+0:00) UTC', offset: 0, abbrev: 'GMT', altName: 'British Standard Time'},
  {value: 'Africa/Casablanca', label: '(GMT+0:00) Casablanca, Monrovia', offset: 0, abbrev: 'WET', altName: 'Morocco Standard Standard Time'},
  {value: 'Europe/London', label: '(GMT+1:00) Edinburgh, London', offset: 1, abbrev: 'BST', altName: 'British Summer Time'},
  {value: 'Europe/Dublin', label: '(GMT+1:00) Dublin', offset: 1, abbrev: 'IST', altName: 'Irish Standard Time'}, 
  {value: 'Europe/Lisbon', label: '(GMT+1:00) Lisbon', offset: 1, abbrev: 'WEST', altName: 'Western European Summer Time'},
  {value: 'Atlantic/Canary', label: '(GMT+1:00) Canary Islands', offset: 1, abbrev: 'WEST', altName: 'Western European Summer Time'},
  {value: 'Africa/Algiers', label: '(GMT+1:00) West Central Africa', offset: 1, abbrev: 'CET', altName: 'Central European Standard Time'},
  {value: 'Europe/Belgrade', label: '(GMT+2:00) Belgrade, Bratislava, Budapest, Ljubljana, Prague', offset: 2, abbrev: 'CEST', altName: 'Central European Summer Time'},
  {value: 'Europe/Sarajevo', label: '(GMT+2:00) Sarajevo, Skopje, Warsaw, Zagreb', offset: 2, abbrev: 'CEST', altName: 'Central European Summer Time'},
  {value: 'Europe/Brussels', label: '(GMT+2:00) Brussels, Copenhagen, Madrid, Paris', offset: 2, abbrev: 'CEST', altName: 'Central European Summer Time'},
  {value: 'Europe/Amsterdam', label: '(GMT+2:00) Amsterdam, Berlin, Bern, Rome, Stockholm, Vienna', offset: 2, abbrev: 'CEST', altName: 'Central European Summer Time'},
  {value: 'Africa/Cairo', label: '(GMT+2:00) Cairo', offset: 2, abbrev: 'EET', altName: 'Eastern European Standard Time'},
  {value: 'Africa/Harare', label: '(GMT+2:00) Harare, Pretoria', offset: 2, abbrev: 'CAT', altName: 'Central Africa Standard Time'},
  {value: 'Europe/Berlin', label: '(GMT+2:00) Frankfurt', offset: 2, abbrev: 'CEST', altName: 'Central European Summer Time'},
  {value: 'Europe/Bucharest', label: '(GMT+3:00) Bucharest', offset: 3, abbrev: 'EEST', altName: 'Eastern European Summer Time'}, 
  {value: 'Europe/Helsinki', label: '(GMT+3:00) Helsinki, Kyiv, Riga, Sofia, Tallinn, Vilnius', offset: 3, abbrev: 'EEST', altName: 'Eastern European Summer Time'},
  {value: 'Europe/Athens', label: '(GMT+3:00) Athens', offset: 3, abbrev: 'EEST', altName: 'Eastern European Summer Time'}, 
  {value: 'Asia/Jerusalem', label: '(GMT+3:00) Jerusalem', offset: 3, abbrev: 'IDT', altName: 'Israel Daylight Time'},
  {value: 'Europe/Moscow', label: '(GMT+3:00) Istanbul, Minsk, Moscow, St. Petersburg, Volgograd', offset: 3, abbrev: 'MSK', altName: 'Moscow Standard Time'},
  {value: 'Asia/Kuwait', label: '(GMT+3:00) Kuwait, Riyadh', offset: 3, abbrev: 'AST', altName: 'Arabian Standard Time'}, 
  {value: 'Africa/Nairobi', label: '(GMT+3:00) Nairobi', offset: 3, abbrev: 'EAT', altName: 'East Africa Standard Time'},
  {value: 'Asia/Baghdad', label: '(GMT+3:00) Baghdad', offset: 3, abbrev: 'AST', altName: 'Arabian Standard Time'},
  {value: 'Asia/Tehran', label: '(GMT+3:30) Tehran', offset: 3.5, abbrev: 'IRST', altName: 'Iran Standard Time'},
  {value: 'Asia/Dubai', label: '(GMT+4:00) Abu Dhabi, Muscat', offset: 4, abbrev: 'GST', altName: 'Gulf Standard Time'},
  {value: 'Asia/Baku', label: '(GMT+4:00) Baku, Tbilisi, Yerevan', offset: 4, abbrev: 'AZT', altName: 'Azerbaijan Standard Time'},
  {value: 'Asia/Kabul', label: '(GMT+4:30) Kabul', offset: 4.5, abbrev: 'AFT', altName: 'Afghanistan Standard Time'},
  {value: 'Asia/Yekaterinburg', label: '(GMT+5:00) Ekaterinburg', offset: 5, abbrev: 'YEKT', altName: 'Yekaterinburg Standard Time'},
  {value: 'Asia/Karachi', label: '(GMT+5:00) Islamabad, Karachi, Tashkent', offset: 5, abbrev: 'PKT', altName: 'Pakistan Standard Time'}, 
  {value: 'Asia/Kolkata', label: '(GMT+5:30) Chennai, Kolkata, Mumbai, New Delhi', offset: 5.5, abbrev: 'IST', altName: 'India Standard Time'},
  {value: 'Asia/Colombo', label: '(GMT+5:30) Sri Jayawardenepura', offset: 5.5, abbrev: 'IST', altName: 'India Standard Time'},
  {value: 'Asia/Kathmandu', label: '(GMT+5:45) Kathmandu', offset: 5.75, abbrev: 'NPT', altName: 'Nepal Standard Time'},
  {value: 'Asia/Dhaka', label: '(GMT+6:00) Astana, Dhaka', offset: 6, abbrev: 'BST', altName: 'Bangladesh Standard Time'},
  {value: 'Asia/Almaty', label: '(GMT+6:00) Almaty, Novosibirsk', offset: 6, abbrev: 'ALMT', altName: 'East Kazakhstan Standard Time'},
  {value: 'Asia/Rangoon', label: '(GMT+6:30) Yangon Rangoon', offset: 6.5, abbrev: 'MMT', altName: 'Myanmar Standard Time'},
  {value: 'Asia/Bangkok', label: '(GMT+7:00) Bangkok, Hanoi, Jakarta', offset: 7, abbrev: 'ICT', altName: 'Indochina Standard Time'},
  {value: 'Asia/Krasnoyarsk', label: '(GMT+7:00) Krasnoyarsk', offset: 7, abbrev: 'KRAT', altName: 'Krasnoyarsk Standard Time'},
  {value: 'Asia/Shanghai', label: '(GMT+8:00) Beijing, Chongqing, Hong Kong SAR, Urumqi', offset: 8, abbrev: 'CST', altName: 'China Standard Time'},
  {value: 'Asia/Kuala_Lumpur', label: '(GMT+8:00) Kuala Lumpur, Singapore', offset: 8, abbrev: 'MYT', altName: 'Malaysia Standard Time'},
  {value: 'Asia/Taipei', label: '(GMT+8:00) Taipei', offset: 8, abbrev: 'CST', altName: 'Taipei Standard Time'},
  {value: 'Australia/Perth', label: '(GMT+8:00) Perth', offset: 8, abbrev: 'AWST', altName: 'Western Australia Standard Time'},
  {value: 'Asia/Irkutsk', label: '(GMT+8:00) Irkutsk, Ulaanbaatar', offset: 8, abbrev: 'IRKT', altName: 'Irkutsk Standard Time'},
  {value: 'Asia/Seoul', label: '(GMT+9:00) Seoul', offset: 9, abbrev: 'KST', altName: 'Korean Standard Time'},
  {value: 'Asia/Tokyo', label: '(GMT+9:00) Osaka, Sapporo, Tokyo', offset: 9, abbrev: 'JST', altName: 'Japan Standard Time'},
  {value: 'Asia/Yakutsk', label: '(GMT+9:00) Yakutsk', offset: 9, abbrev: 'YAKT', altName: 'Yakutsk Standard Time'},
  {value: 'Australia/Darwin', label: '(GMT+9:30) Darwin', offset: 9.5, abbrev: 'ACST', altName: 'Australian Central Standard Time'},
  {value: 'Australia/Adelaide', label: '(GMT+9:30) Adelaide', offset: 9.5, abbrev: 'ACST', altName: 'Central Australia Standard Time'},
  {value: 'Australia/Sydney', label: '(GMT+10:00) Canberra, Melbourne, Sydney', offset: 10, abbrev: 'AEST', altName: 'Eastern Australia Standard Time'},
  {value: 'Australia/Brisbane', label: '(GMT+10:00) Brisbane', offset: 10, abbrev: 'AEST', altName: 'Brisbane Standard Time'}, 
  {value: 'Australia/Hobart', label: '(GMT+10:00) Hobart', offset: 10, abbrev: 'AEST', altName: 'Eastern Australia Standard Time'},
  {value: 'Asia/Vladivostok', label: '(GMT+10:00) Vladivostok', offset: 10, abbrev: 'VLAT', altName: 'Vladivostok Standard Time'},
  {value: 'Pacific/Guam', label: '(GMT+10:00) Guam, Port Moresby', offset: 10, abbrev: 'ChST', altName: 'Chamorro Standard Time'},
  {value: 'Asia/Magadan', label: '(GMT+11:00) Magadan, Solomon Islands, New Caledonia', offset: 11, abbrev: 'MAGT', altName: 'Magadan Standard Time'},
  {value: 'Asia/Kamchatka', label: '(GMT+12:00) Kamchatka, Marshall Islands', offset: 12, abbrev: 'PETT', altName: 'Petropavlovsk-Kamchatski Standard Time'},
  {value: 'Pacific/Fiji', label: '(GMT+12:00) Fiji Islands', offset: 12, abbrev: 'FJT', altName: 'Fiji Standard Time'}, 
  {value: 'Pacific/Auckland', label: '(GMT+12:00) Auckland, Wellington', offset: 12, abbrev: 'NZST', altName: 'New Zealand Standard Time'},
  {value: 'Pacific/Tongatapu', label: "(GMT+13:00) Nuku'alofa", offset: 13, abbrev: 'TOT', altName: 'Tonga Standard Time'}
  ]
//let timezonelist=oldtimezonelist.filter(oldtime=>newTimzonelist.find(newTime=>newTime.value==oldtime.timezoneName))
functions.getTimezoneList = (data) => {
  return new Promise(async(resolve, reject) => {
    try {
      //   let timezonelist = require("../../controllers/timezonelist.json");
      //let timezonelist =require("../../controllers/timezonelist.json")

    //   let isTimezoneListAvailable = await getDataFromCache("timezonelist:")
    //   if (isTimezoneListAvailable && isTimezoneListAvailable != "") {
    //     isTimezoneListAvailable = JSON.parse(isTimezoneListAvailable)

    //     return resolve(isTimezoneListAvailable)
    //   }

      timezonelist.forEach((zone) => {
        zone.timezoneAbbr = DateTime.now()
          .setZone(zone.timezoneName.trim())
          .toFormat("ZZZZZ");
        // .match(/[A-Z]/gi)
        // .join("");
        zone.timezone = DateTime.now()
          .setZone(zone.timezoneName.trim())
          .toFormat("ZZ");
        // logger.debug(zone.timezoneName, zone.timezoneAbbr, zone.timezone, DateTime.now().setZone('W-SU').toFormat('ZZ'),DateTime.now().setZone('W-SU').toFormat('dd-MM-yyyy HH:mm:ss'));
      });

      // ['America/Argentina/ComodRivadavia', 'America/Knox_IN', 'America/Nuuk', 'Antarctica/McMurdo', 'Australia/ACT', 'Australia/LHI', 'Australia/NSW', 'Brazil/DeNoronha', 'CET', 'Chile/EasterIsland', 'CST6CDT', 'EET', 'EST', 'EST5EDT', 'Etc/UCT', 'GB', 'GB-Eire', 'GMT+0', 'GMT-0', 'GMT0', 'HST', 'MET', 'Mexico/BajaNorte', 'Mexico/BajaSur', 'MST', 'MST7MDT', 'NZ', 'NZ-CHAT', 'PRC', 'PST8PDT', 'ROC', 'ROK', 'UCT', 'US/Alaska', 'US/Aleutian', 'US/Arizona', 'US/Central', 'US/East-Indiana', 'US/Eastern', 'US/Hawaii', 'US/Indiana-Starke', 'US/Michigan', 'US/Mountain', 'US/Pacific', 'US/Samoa', 'W-SU', 'WET']

      // for this getting invalid date because of old node version so we are removing them from the list
      // remove Invalid DateTime from the list
      timezonelist = timezonelist.filter((zone) => {
        return DateTime.now().setZone(zone.timezoneName.trim()).isValid;
      });

      const { timezoneAbbr, timezone, timezoneName } = data;

      // domain.logger.debug(
      //   `timezoneAbbr: ${timezoneAbbr} ` +
      //   `timezone: ${timezone} ` +
      //   `timezoneName: ${timezoneName}`
      // );

      if (timezoneName) {
        timezonelist = timezonelist.filter((zone) => {
          return zone.timezoneName
            .toLowerCase()
            .includes(timezoneName.toLowerCase());
        });
      } else if (timezoneAbbr) {
        timezonelist = timezonelist.filter((zone) => {
          return zone.timezoneAbbr
            .toLowerCase()
            .includes(timezoneAbbr.toLowerCase());
        });
      } else if (timezone) {
        timezonelist = timezonelist.filter((zone) => {
          return zone.timezone.toLowerCase().includes(timezone.toLowerCase());
        });
      }

      // sort the list by timezone
      timezonelist = timezonelist.sort((a, b) => {
        return a.timezone.localeCompare(b.timezone) * -1;
      });

    //   await setDataToCache(`timezonelist:`, JSON.stringify(timezonelist), 604800);  // 1 week in sec

      resolve(timezonelist);
      // resolve({});
    } catch (error) {
      logger.error("EHC - QJ330L | " + error.stack);
      reject(error);
    }
  });
};



export default functions;
