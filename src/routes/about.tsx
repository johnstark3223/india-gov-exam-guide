import { createFileRoute, Link } from "@tanstack/react-router";
import { BellRing, Calculator, FileText, GraduationCap, Route as RouteIcon, Wrench } from "lucide-react";
import type { ReactNode } from "react";
import { InfoPage, InfoSection } from "@/components/info-page";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  staticData: { sitemap: true },
  head: () =>
    pageHead(
      "/about",
      "About Us | GovtIndiaExam",
      "GovtIndiaExam brings government exam forms, admit cards, answer keys and results together with a marks calculator and an exam trip planner. हिंदी और English में।",
    ),
  component: AboutPage,
});

type Service = { icon: ReactNode; en: string; hi: string; enText: string; hiText: string };

const SERVICES: Service[] = [
  {
    icon: <FileText className="size-5" />,
    en: "Exam updates",
    hi: "परीक्षा अपडेट",
    enText:
      "Online forms, admit cards, answer keys and results for central and state exams, each with its important dates.",
    hiText:
      "केंद्र और राज्य की परीक्षाओं के ऑनलाइन फॉर्म, एडमिट कार्ड, उत्तर कुंजी और रिजल्ट, सभी ज़रूरी तारीखों के साथ।",
  },
  {
    icon: <GraduationCap className="size-5" />,
    en: "Exams for your qualification",
    hi: "आपकी योग्यता के अनुसार परीक्षाएँ",
    enText: "Choose your qualification, from 10th pass to PhD, and see only the exams you can apply for.",
    hiText: "अपनी योग्यता चुनें, 10वीं पास से PhD तक, और केवल वही परीक्षाएँ देखें जिनके लिए आप आवेदन कर सकते हैं।",
  },
  {
    icon: <Calculator className="size-5" />,
    en: "Marks Calculator",
    hi: "मार्क्स कैलकुलेटर",
    enText:
      "Pick your exam, shift and booklet set, mark your answers and see your marks with negative marking before the result.",
    hiText:
      "अपनी परीक्षा, शिफ्ट और बुकलेट सेट चुनें, अपने उत्तर भरें और रिजल्ट से पहले नेगेटिव मार्किंग के साथ अपने अंक जानें।",
  },
  {
    icon: <RouteIcon className="size-5" />,
    en: "Exam Trip Planner",
    hi: "परीक्षा यात्रा प्लानर",
    enText:
      "Enter your exam timings and pickup point. Choose a same-day ride we arrange, a travel partner, or a full plan by bus and train with stay and return.",
    hiText:
      "अपनी परीक्षा का समय और पिकअप पॉइंट भरें। उसी दिन की सवारी, यात्रा साथी, या बस और ट्रेन से पूरा प्लान चुनें, ठहरने और वापसी के साथ।",
  },
  {
    icon: <Wrench className="size-5" />,
    en: "Free tools for forms",
    hi: "फॉर्म भरने के मुफ़्त टूल",
    enText: "Resize your photo and signature, compress images, and make, merge or shrink PDFs.",
    hiText: "फोटो और सिग्नेचर का साइज़ बदलें, इमेज छोटी करें, और PDF बनाएँ, जोड़ें या छोटी करें।",
  },
  {
    icon: <BellRing className="size-5" />,
    en: "Free alerts",
    hi: "मुफ़्त अलर्ट",
    enText: "Join our WhatsApp or Telegram channel and get new updates on your phone.",
    hiText: "हमारे WhatsApp या Telegram चैनल से जुड़ें और नए अपडेट सीधे अपने फोन पर पाएँ।",
  },
];

function AboutPage() {
  return (
    <InfoPage
      title="About Us"
      intro="GovtIndiaExam keeps government exam updates and free tools in one simple place."
    >
      <InfoSection heading="Who we are · हम कौन हैं">
        <p>
          GovtIndiaExam is a free website for everyone preparing for a government job in India. We
          bring exam updates and useful tools together, so you spend your time studying, not
          searching.
        </p>
        <p lang="hi">
          GovtIndiaExam भारत में सरकारी नौकरी की तैयारी करने वाले हर विद्यार्थी के लिए एक मुफ़्त वेबसाइट है। हम
          परीक्षा अपडेट और काम के टूल एक जगह लाते हैं, ताकि आपका समय खोजने में नहीं, पढ़ाई में लगे।
        </p>
      </InfoSection>

      <InfoSection heading="Our services · हमारी सेवाएँ">
        <ul className="grid list-none! gap-3 space-y-0! pl-0! sm:grid-cols-2">
          {SERVICES.map((s) => (
            <li key={s.en} className="rounded-xl border border-border bg-background p-4">
              <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-primary">
                {s.icon}
              </span>
              <h3 className="mt-3 text-base font-bold text-foreground">{s.en}</h3>
              <p className="text-sm font-semibold text-primary" lang="hi">
                {s.hi}
              </p>
              <p className="mt-2 text-sm">{s.enText}</p>
              <p className="mt-1 text-sm" lang="hi">
                {s.hiText}
              </p>
            </li>
          ))}
        </ul>
      </InfoSection>

      <InfoSection heading="Who it is for · यह किसके लिए है">
        <p>
          Anyone preparing for SSC, Railway, Bank, UPSC, Police, Teaching or state exams, from 10th
          pass to PhD.
        </p>
        <p lang="hi">
          SSC, रेलवे, बैंक, UPSC, पुलिस, शिक्षक भर्ती या राज्य की परीक्षाओं की तैयारी करने वाले सभी विद्यार्थी, 10वीं
          पास से PhD तक।
        </p>
      </InfoSection>

      <InfoSection heading="How to use it · कैसे इस्तेमाल करें">
        <ul>
          <li>Pick Online Forms, Admit Card, Answer Key or Result on the home page.</li>
          <li>
            Use the <Link to="/marks-calculator">Marks Calculator</Link> after your exam.
          </li>
          <li>
            Use the <Link to="/exam-trip-planner">Exam Trip Planner</Link> before your exam.
          </li>
        </ul>
        <ul lang="hi">
          <li>होम पेज पर ऑनलाइन फॉर्म, एडमिट कार्ड, उत्तर कुंजी या रिजल्ट चुनें।</li>
          <li>परीक्षा के बाद मार्क्स कैलकुलेटर से अपने अंक जानें।</li>
          <li>परीक्षा से पहले यात्रा प्लानर से अपनी यात्रा तय करें।</li>
        </ul>
      </InfoSection>

      <InfoSection heading="Please note · कृपया ध्यान दें">
        <p>
          We are not a government website. Always confirm dates and details with the official
          notice. Have a question? <Link to="/contact">Contact us</Link>.
        </p>
        <p lang="hi">
          हम सरकारी वेबसाइट नहीं हैं। तारीखें और जानकारी हमेशा आधिकारिक नोटिस से ज़रूर मिलाएँ।
        </p>
      </InfoSection>
    </InfoPage>
  );
}
