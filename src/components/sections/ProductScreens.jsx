import ScreensGallery from "@/components/screens/ScreensGallery";
import SectionHeading from "@/components/ui/SectionHeading";

/** Real screenshots of Bitots HIMS, placed before the interactive simulator. */
export default function ProductScreens() {
  return (
    <section id="screens" aria-labelledby="screens-heading" className="section-y bg-white">
      <div className="container-page">
        <SectionHeading
          id="screens-heading"
          align="center"
          eyebrow="Real screens"
          title="The screens your owners and staff will use"
          lead="Screenshots from Bitots HIMS: the owner dashboard, then patient registration, ABHA creation and Scan & Share from one desk."
        />
        <div className="mt-12">
          <ScreensGallery />
        </div>
      </div>
    </section>
  );
}
