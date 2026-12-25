Oublie la table massajid_app_villes

CREATE TABLE massajid_app_provinces (id integer NOT NULL PRIMARY KEY AUTOINCREMENT, jihat varchar (9) NOT NULL, region_id bigint NOT NULL REFERENCES massajid_app_regions (id) DEFERRABLE INITIALLY DEFERRED, nomFr varchar (100) NOT NULL, nomAr varchar (100), image varchar (100), "wikipedia_url" varchar(200) NULL);
CREATE TABLE sqlite_sequence(name,seq);
CREATE TABLE massajid_app_villes (id integer NOT NULL PRIMARY KEY AUTOINCREMENT, province_id bigint NOT NULL REFERENCES massajid_app_provinces (id) DEFERRABLE INITIALLY DEFERRED, nomFr varchar (100) NOT NULL, nomAr varchar (100), image varchar (100));
CREATE TABLE massajid_app_prefectures (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, nomFr varchar (100) NOT NULL, nomAr varchar (100), province_id INTEGER REFERENCES massajid_app_provinces (id) DEFERRABLE INITIALLY DEFERRED NOT NULL, image varchar (100), "wikipedia_url" varchar(200) NULL);
CREATE TABLE massajid_app_regions (id integer NOT NULL PRIMARY KEY AUTOINCREMENT, com text, image varchar (100), nomFr varchar (100) NOT NULL, nomAr varchar (100), wikipedia_url varchar (200));
CREATE TABLE massajid_app_masjid (id integer NOT NULL PRIMARY KEY AUTOINCREMENT, nomFr varchar (150) NOT NULL, nomAr varchar (100), prefecture_id biginit REFERENCES massajid_app_prefectures (id) DEFERRABLE INITIALLY DEFERRED NOT NULL, quartier varchar (150), adresse text, commentaire text, facebook_url varchar (200), position varchar (200), iframe text, image_dir varchar (100));
CREATE INDEX massajid_app_territoire_region_id_305040c0 ON massajid_app_provinces ("region_id");
CREATE INDEX massajid_app_villes_Territoire_id_33850ef5 ON massajid_app_villes (province_id);
CREATE VIEW "Regions-Provinces" AS SELECT r.nomFr AS Region, t.nomFr AS Province, t.jihat as Jihate FROM massajid_app_provinces t JOIN massajid_app_regions r WHERE t.region_id = r.id ORDER BY r.nomFr, t.nomFr
/* "Regions-Provinces"(Region,Province,Jihate) */;
CREATE VIEW All_Massajid AS SELECT r.nomFr AS Region, p.nomFr AS Province, pr.nomFr AS Prefecture, m.nomFr AS Masjid, m.nomAr AS المسجد FROM massajid_app_regions r JOIN massajid_app_provinces p JOIN massajid_app_prefectures pr JOIN massajid_app_masjid m WHERE p.region_id = r.id AND pr.province_id = p.id and m.prefecture_id = pr.id ORDER BY Region, province_id, Prefecture, Masjid
/* All_Massajid(Region,Province,Prefecture,Masjid,"المسجد") */;
CREATE VIEW All_Images_From_Dir_Of_All_Massajid AS SELECT m.id AS Id, m.nomFr AS Masjid, m.nomAr AS المسجد , m.image_dir AS Dir
      FROM massajid_app_masjid m
 ORDER BY id, image_dir
/* All_Images_From_Dir_Of_All_Massajid(Id,Masjid,"المسجد",Dir) */;
CREATE VIEW All_Images AS SELECT i.id AS Id, i.nom_id AS Nom_Id, i.njpg AS Njpg FROM massajid_app_images_Old i ORDER BY Nom_Id;
CREATE VIEW All_Img_From_Directory_Plus_Count AS SELECT m.id AS Id, m.nomFr AS Masjid, m.nomAr AS المسجد, m.image_dir AS Dir, count(al.nom_id) AS Nombre FROM massajid_app_images_Old al JOIN massajid_app_masjid m ON al.nom_id = m.id GROUP BY Dir ORDER BY id, Dir, Nombre;
CREATE TABLE massajid_app_images (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, masjid_id bigint NOT NULL REFERENCES massajid_app_masjid (id) DEFERRABLE INITIALLY DEFERRED, njpg varchar NOT NULL, CONSTRAINT unique_njpg_nom UNIQUE (masjid_id, njpg));
CREATE INDEX massajid_app_images_02_nom_id_68c9d1ae ON massajid_app_images (masjid_id);
-----------------------------------------------------------------------------------------

massajid_app_provinces|1
sqlite_sequence|1
massajid_app_villes|1
massajid_app_prefectures|1
massajid_app_regions|1
massajid_app_masjid|1
massajid_app_images|1