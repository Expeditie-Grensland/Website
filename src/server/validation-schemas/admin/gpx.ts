import { z } from "zod";
import {
  adminObjectError,
  checkboxSchema,
  expeditieIdCheckSchema,
  timeZoneSchema,
} from "./common.js";

const gpxWayPointSchema = z.object(
  {
    time: z.iso.datetime({
      error:
        "Een waypoint in het GPX-bestand heeft een ongeldige of ontbrekende tijd",
    }),
    name: z.string({
      error: "Een waypoint in het GPX-bestand heeft geen geldige naam",
    }),
    desc: z
      .string({
        error:
          "Een waypoint in het GPX-bestand heeft een ongeldige beschrijving",
      })
      .optional(),
  },
  { error: "Een waypoint in het GPX-bestand is ongeldig" }
);

const gpxTrackPointSchema = z.object(
  {
    time: z.iso.datetime({
      error:
        "Een trackpunt in het GPX-bestand heeft een ongeldige of ontbrekende tijd",
    }),
    _lat: z.number({
      error:
        "Een trackpunt in het GPX-bestand heeft een ongeldige of ontbrekende breedtegraad (lat)",
    }),
    _lon: z.number({
      error:
        "Een trackpunt in het GPX-bestand heeft een ongeldige of ontbrekende lengtegraad (lon)",
    }),
    ele: z
      .number({
        error:
          "Een trackpunt in het GPX-bestand heeft een ongeldige hoogte (ele)",
      })
      .optional(),
  },
  { error: "Een trackpunt in het GPX-bestand is ongeldig" }
);

export const gpxXmlFileSchema = z.object(
  {
    gpx: z.object(
      {
        wpt: z
          .array(gpxWayPointSchema, {
            error: "De waypoints (<wpt>) in het GPX-bestand zijn ongeldig",
          })
          .default([]),

        trk: z.array(
          z.object(
            {
              trkseg: z.array(
                z.object(
                  {
                    trkpt: z.array(gpxTrackPointSchema, {
                      error:
                        "Een tracksegment in het GPX-bestand bevat geen geldige trackpunten (<trkpt>)",
                    }),
                  },
                  {
                    error:
                      "Een tracksegment (<trkseg>) in het GPX-bestand is ongeldig",
                  }
                ),
                {
                  error:
                    "Een track in het GPX-bestand bevat geen geldige segmenten (<trkseg>)",
                }
              ),
            },
            { error: "Een track (<trk>) in het GPX-bestand is ongeldig" }
          ),
          { error: "Het GPX-bestand bevat geen geldige tracks (<trk>)" }
        ),
      },
      {
        error:
          "Het geüploade bestand is geen geldig GPX-bestand (het <gpx>-element ontbreekt)",
      }
    ),
  },
  { error: "Het geüploade bestand is geen geldig GPX-bestand" }
);

export const gpxSchema = z.object(
  {
    segment_id: z.coerce
      .number({ error: "Kies een geldig segment" })
      .int("Kies een geldig segment"),
    time_zone: timeZoneSchema,
    enable_locations: checkboxSchema,
    enable_stories: checkboxSchema,
    file: z.preprocess(
      (f) => (Array.isArray(f) ? f : f === undefined ? [] : [f]),
      z
        .array(
          z.instanceof(Buffer, {
            error: "Selecteer minstens één geldig GPX-bestand",
          }),
          { error: "Selecteer minstens één geldig GPX-bestand" }
        )
        .nonempty("Selecteer minstens één GPX-bestand")
    ),
  },
  { error: adminObjectError }
);

export const gpxPrefixParamsSchema = z.object({
  expeditie: expeditieIdCheckSchema,
});
