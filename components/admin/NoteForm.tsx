import { saveNote } from "@/lib/admin/actions";
import { Form } from "./forms";
import { Area, PANEL } from "./ui";

/** Private note of a request, a client or a project. */
export default function NoteForm({ on, id, note }: { on: "leads" | "clients" | "projects"; id: number; note: string }) {
  return (
    <section className={PANEL}>
      <Form key={id} action={saveNote} submit="Garder la note" look="btn-ghost">
        <input type="hidden" name="on" value={on} />
        <input type="hidden" name="id" value={id} />
        <Area label="Note pour vous" name="note" rows={5} maxLength={4000} defaultValue={note} hint="Le client ne la voit jamais." />
      </Form>
    </section>
  );
}
