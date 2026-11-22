// Interrupteur du module vélos (data/site.json > SHOW_BIKES) : à false, la page n'est pas générée
// et n'apparaît pas dans le sitemap. Calculé à chaque build, donc pris en compte sans redémarrer `npm run dev`.
import fs from "node:fs";

export default {
  eleventyComputed: {
    // config/bikestocks.json > afficher_badge_remise, relu à chaque build.
    afficherBadge: () => JSON.parse(fs.readFileSync(new URL("../config/bikestocks.json", import.meta.url), "utf8")).afficher_badge_remise !== false,
    permalink: (data) => (data.site.SHOW_BIKES ? "/velos-a-vendre/" : false),
    eleventyExcludeFromCollections: (data) => !data.site.SHOW_BIKES,
  },
};
