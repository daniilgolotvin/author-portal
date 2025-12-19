import { ContactForm } from "./ContactForm";

export const metadata = {
  title: "Контакты"
};

export default function ContactPage() {
  return (
    <section className="py-6">
      <ContactForm />
    </section>
  );
}
