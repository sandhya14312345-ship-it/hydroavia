import i18n from "i18next";

import { initReactI18next } from "react-i18next";
import Backend from "i18next-http-backend";


const fallbackLng = "en_us";

i18n
  .use(Backend)
  .use(initReactI18next)
  .init({
    backend: {
      loadPath: "/v1/webapi/getkeys?lng={{lng}}&ns={{ns}}",
    },
    saveMissing: true,
    missingKeyHandler: (lng, ns, key, fallbackValue) => {
      // console.log("missingKeyHandler", lng, ns, key, fallbackValue);
    },


    fallbackLng: fallbackLng,
  });

export default i18n;


