/** A name with the email underneath, as in every admin table. */
export function Person({ person }: { person: { name: string; email: string } | null }) {
  if (!person) return "Deleted account";
  return (
    <>
      <span className="block font-medium wrap-anywhere">{person.name}</span>
      <span className="block text-sm wrap-anywhere text-plum-grey">{person.email}</span>
    </>
  );
}
