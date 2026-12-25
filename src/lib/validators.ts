import { z } from 'zod';

const optionalString = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => v ?? '');

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Nom d’utilisateur requis'),
  password: z.string().min(1, 'Mot de passe requis'),
});

export const regionSchema = z.object({
  nomFr: z.string().trim().min(1, 'Le nom en français est requis').max(100),
  nomAr: optionalString,
  com: optionalString,
  image: optionalString,
  wikipedia_url: optionalString,
});

export const provinceSchema = z.object({
  region_id: z.coerce.number().int().positive('Région parente requise'),
  jihat: z.string().trim().min(1, 'Le type (jihat) est requis').max(20),
  nomFr: z.string().trim().min(1, 'Le nom en français est requis').max(100),
  nomAr: optionalString,
  image: optionalString,
  wikipedia_url: optionalString,
});

export const prefectureSchema = z.object({
  province_id: z.coerce.number().int().positive('Province parente requise'),
  nomFr: z.string().trim().min(1, 'Le nom en français est requis').max(100),
  nomAr: optionalString,
  image: optionalString,
  wikipedia_url: optionalString,
});

export const masjidSchema = z.object({
  prefecture_id: z.coerce.number().int().positive('Préfecture parente requise'),
  nomFr: z.string().trim().min(1, 'Le nom en français est requis').max(150),
  nomAr: optionalString,
  quartier: optionalString,
  adresse: optionalString,
  commentaire: optionalString,
  facebook_url: optionalString,
  position: optionalString,
  iframe: optionalString,
  image_dir: optionalString,
});

export const masjidImageSchema = z.object({
  masjid_id: z.coerce.number().int().positive('Mosquée requise'),
  njpg: z.string().trim().min(1, 'Le nom du fichier image (njpg) est requis').max(200),
});
