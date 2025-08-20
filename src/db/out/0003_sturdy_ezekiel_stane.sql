CREATE TABLE
	"project_users" (
		"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (
			sequence name "project_users_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START
			WITH
				1 CACHE 1
		),
		"project_id" integer NOT NULL,
		"user_id" text NOT NULL,
		"role" varchar(50) DEFAULT 'member' NOT NULL,
		"created_at" timestamp
		with
			time zone DEFAULT now () NOT NULL,
			"updated_at" timestamp
		with
			time zone DEFAULT now () NOT NULL
	);

--> statement-breakpoint
ALTER TABLE "projects"
DROP CONSTRAINT "projects_owner_id_users_id_fk";

--> statement-breakpoint
ALTER TABLE "project_users" ADD CONSTRAINT "project_users_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects" ("id") ON DELETE cascade ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE "project_users" ADD CONSTRAINT "project_users_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users" ("id") ON DELETE cascade ON UPDATE no action;

--> statement-breakpoint
CREATE UNIQUE INDEX "unique_project_user" ON "project_users" USING btree ("project_id", "user_id");

--> statement-breakpoint
INSERT INTO
	"project_users" (
		"project_id",
		"user_id",
		"role",
		"created_at",
		"updated_at"
	)
SELECT
	"id" as project_id,
	"owner_id" as user_id,
	'owner' as role,
	"created_at",
	"created_at" as updated_at
FROM
	"projects"
WHERE
	"owner_id" IS NOT NULL;

--> statement-breakpoint
INSERT INTO
	"project_users" (
		"project_id",
		"user_id",
		"role",
		"created_at",
		"updated_at"
	)
SELECT
	p."id" as project_id,
	unnest (p."shared_user_ids") as user_id,
	'member' as role,
	p."created_at",
	p."created_at" as updated_at
FROM
	"projects" p
WHERE
	array_length (p."shared_user_ids", 1) > 0;