ALTER TABLE "task_users" RENAME COLUMN "todo_id" TO "task_id";--> statement-breakpoint
ALTER TABLE "tasks" DROP CONSTRAINT "todos_user_id_users_id_fk";
--> statement-breakpoint
ALTER TABLE "tasks" DROP CONSTRAINT "todos_project_id_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "task_users" DROP CONSTRAINT "todo_users_todo_id_todos_id_fk";
--> statement-breakpoint
ALTER TABLE "task_users" DROP CONSTRAINT "todo_users_user_id_users_id_fk";
--> statement-breakpoint
DROP INDEX "unique_todo_user";--> statement-breakpoint
DROP INDEX "unique_project_user";--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "user_ids" SET DEFAULT '{}';--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_users" ADD CONSTRAINT "task_users_task_id_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "task_users" ADD CONSTRAINT "task_users_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "unique_task_user" ON "task_users" USING btree ("task_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "unique_project_user" ON "project_users" USING btree ("project_id","user_id");