CREATE TABLE
	"todo_users" (
		"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (
			sequence name "todo_users_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START
			WITH
				1 CACHE 1
		),
		"todo_id" integer NOT NULL,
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
ALTER TABLE "todo_users" ADD CONSTRAINT "todo_users_todo_id_todos_id_fk" FOREIGN KEY ("todo_id") REFERENCES "public"."todos" ("id") ON DELETE cascade ON UPDATE no action;

--> statement-breakpoint
ALTER TABLE "todo_users" ADD CONSTRAINT "todo_users_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users" ("id") ON DELETE cascade ON UPDATE no action;

--> statement-breakpoint
CREATE UNIQUE INDEX "unique_todo_user" ON "todo_users" USING btree ("todo_id", "user_id");

--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users" ("id") ON DELETE cascade ON UPDATE no action;