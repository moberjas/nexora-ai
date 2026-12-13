"use client";

import React, { useState, useRef, useEffect } from "react";
import { SignInButton, UserButton, useUser } from "@clerk/nextjs";

interface Message {
  role: "user" | "assistant";
  content: string;
  image?: string;
}

type LangCode = "ar" | "en" | "fr" | "es" | "tr" | "de";

interface LanguageConfig {
  code: LangCode;
  label: string;
  flag: string;
  dir: "rtl" | "ltr";
  speechLang: string;
  badge: string;
  heroPrefix: string;
  heroDesc: string;
  upgradeBtn: string;
  signInBtn: string;
  proBannerTitle: string;
  proBannerSub: string;
  proBannerCta: string;
  placeholderDefault: string;
  placeholderImage: string;
  placeholderListening: string;
  sendBtn: string;
  imageReadyTitle: string;
  imageReadySub: string;
  downloadImg: string;
  listenBtn: string;
  copyBtn: string;
  copiedBtn: string;
  loadingText: string;
  quickPrompts: {
    icon: string;
    title: string;
    desc: string;
    prompt: string;
  }[];
}

const LANGUAGES: Record<LangCode, LanguageConfig> = {
  ar: {
    code: "ar",
    label: "العربية",
    flag: "🇯🇴",
    dir: "rtl",
    speechLang: "ar-JO",
    badge: "محادثة ذكية • صوت • تعديل وتلوين الصور بالذكاء الاصطناعي 🎨",
    heroPrefix: "أنجز أعمالك وعدّل صورك مع",
    heroDesc:
      "اكتب سؤالك، تحدث بالمايك، أو ارفع أي صورة لتعديلها أو تلوينها فوراً. احصل على قوة الذكاء الاصطناعي الكاملة بسعر $7.99 فقط بدلاً من $20 شهرياً.",
    upgradeBtn: "⚡ ترقية لـ PRO",
    signInBtn: "تسجيل الدخول",
    proBannerTitle: "💎 باقة Nexora PRO المفتوحة — وفّر أكثر من 60%",
    proBannerSub: "رسائل غير محدودة • تعديل وتلوين الصور • تحدث بالمايك",
    proBannerCta: "اشترك الآن ($7.99) ←",
    placeholderDefault: "اسأل أو ارفع صورة 🖼️ لتعديلها...",
    placeholderImage: "اكتب التعديل على الصورة (مثلاً: لونها بألوان زاهية)...",
    placeholderListening: "جاري الاستماع لصوتك... تكلّم الآن",
    sendBtn: "إرسال",
    imageReadyTitle: "صورة جاهزة للتعديل 🎨",
    imageReadySub: "اكتب التعديل المطلوب تحت واضغط إرسال",
    downloadImg: "⬇️ تحميل الصورة المعدّلة",
    listenBtn: "🔊 استماع",
    copyBtn: "📋 نسخ الرد",
    copiedBtn: "✅ تم النسخ",
    loadingText: "Nexora AI يعالج طلبك...",
    quickPrompts: [
      {
        icon: "🎨",
        title: "تعديل وتلوين الصور بالذكاء الاصطناعي",
        desc: "ارفع صورة واكتب التعديل المطلوب (تلوين، تغيير خلفية، إضاءة)",
        prompt: "لونها بألوان زاهية واحترافية",
      },
      {
        icon: "🚀",
        title: "خطة تسويق سريعة",
        desc: "اكتبلي خطة تسويقية لمشروعي خلال 7 أيام",
        prompt: "اكتبلي خطة تسويقية عملية ومختصرة لمشروع ناشئ خلال 7 أيام لجذب أول 100 زبون.",
      },
      {
        icon: "✍️",
        title: "محتوى تيك توك وريلز",
        desc: "أفكار فيديوهات قصيرة تجيب مشاهدات عالية",
        prompt: "اعطيني 5 أفكار فيديوهات قصيرة (Reels / TikTok) مع هوك قوي في أول 3 ثوانٍ.",
      },
      {
        icon: "🌐",
        title: "ترجمة وصياغة احترافية",
        desc: "ترجم أو حسّن صياغة إيميل ورسالة رسمية",
        prompt: "أعد صياغة هذا النص بأسلوب احترافي ومقنع باللغتين العربية والإنجليزية:",
      },
    ],
  },
  en: {
    code: "en",
    label: "English",
    flag: "🇺🇸",
    dir: "ltr",
    speechLang: "en-US",
    badge: "Smart Chat • Voice • AI Image Editing & Colorization 🎨",
    heroPrefix: "Get things done & edit images with",
    heroDesc:
      "Type your question, speak with your mic, or upload any image to edit or colorize it instantly. Unlock full AI power for just $7.99/mo instead of $20.",
    upgradeBtn: "⚡ Upgrade PRO",
    signInBtn: "Sign In",
    proBannerTitle: "💎 Nexora PRO Unlimited — Save over 60%",
    proBannerSub: "Unlimited messages • AI Image Editing & Coloring • Voice Chat",
    proBannerCta: "Subscribe Now ($7.99) →",
    placeholderDefault: "Ask anything or upload an image 🖼️ to edit...",
    placeholderImage: "Describe your image edit (e.g., colorize with vibrant colors)...",
    placeholderListening: "Listening to your voice... Speak now",
    sendBtn: "Send",
    imageReadyTitle: "Image ready to edit 🎨",
    imageReadySub: "Type your edit below and click Send",
    downloadImg: "⬇️ Download Edited Image",
    listenBtn: "🔊 Listen",
    copyBtn: "📋 Copy",
    copiedBtn: "✅ Copied",
    loadingText: "Nexora AI is processing...",
    quickPrompts: [
      {
        icon: "🎨",
        title: "AI Image Editing & Colorization",
        desc: "Upload an image and describe your edit (colorize, background, lighting)",
        prompt: "Colorize it with vibrant professional colors",
      },
      {
        icon: "🚀",
        title: "7-Day Marketing Plan",
        desc: "Generate a fast growth plan for my business",
        prompt: "Write a practical 7-day marketing plan for a startup to get its first 100 customers.",
      },
      {
        icon: "✍️",
        title: "Viral TikTok & Reels Ideas",
        desc: "Short-form video concepts with strong hooks",
        prompt: "Give me 5 viral Reels / TikTok video ideas with a strong 3-second hook.",
      },
      {
        icon: "🌐",
        title: "Professional Email & Translation",
        desc: "Polish or translate business messages",
        prompt: "Rewrite this text professionally and persuasively:",
      },
    ],
  },
  fr: {
    code: "fr",
    label: "Français",
    flag: "🇫🇷",
    dir: "ltr",
    speechLang: "fr-FR",
    badge: "Chat IA • Voix • Édition et Colorisation d'Images 🎨",
    heroPrefix: "Accomplissez vos tâches et éditez vos images avec",
    heroDesc:
      "Posez votre question, parlez au micro ou importez une image pour la modifier ou la coloriser instantanément. Accès complet à 7,99 $/mois au lieu de 20 $.",
    upgradeBtn: "⚡ Passer PRO",
    signInBtn: "Connexion",
    proBannerTitle: "💎 Nexora PRO Illimité — Économisez plus de 60 %",
    proBannerSub: "Messages illimités • Édition d'images IA • Chat vocal",
    proBannerCta: "S'abonner (7,99 $) →",
    placeholderDefault: "Posez une question ou importez une image 🖼️...",
    placeholderImage: "Décrivez la modification souhaitée...",
    placeholderListening: "Écoute en cours... Parlez maintenant",
    sendBtn: "Envoyer",
    imageReadyTitle: "Image prête à éditer 🎨",
    imageReadySub: "Écrivez votre modification ci-dessous",
    downloadImg: "⬇️ Télécharger l'image",
    listenBtn: "🔊 Écouter",
    copyBtn: "📋 Copier",
    copiedBtn: "✅ Copié",
    loadingText: "Nexora AI traite votre demande...",
    quickPrompts: [
      {
        icon: "🎨",
        title: "Édition et colorisation d'images IA",
        desc: "Importez une image et indiquez la modification",
        prompt: "Colorise cette image avec des couleurs vives",
      },
      {
        icon: "🚀",
        title: "Plan marketing rapide",
        desc: "Stratégie sur 7 jours pour lancer votre projet",
        prompt: "Écris un plan marketing pratique sur 7 jours pour attirer les 100 premiers clients.",
      },
      {
        icon: "✍️",
        title: "Idées TikTok et Reels",
        desc: "Concepts de vidéos courtes virales",
        prompt: "Donne-moi 5 idées de vidéos courtes (Reels / TikTok) avec une accroche forte.",
      },
      {
        icon: "🌐",
        title: "Rédaction professionnelle",
        desc: "Améliorez ou traduisez un e-mail",
        prompt: "Reformule ce texte de manière professionnelle et convaincante :",
      },
    ],
  },
  es: {
    code: "es",
    label: "Español",
    flag: "🇪🇸",
    dir: "ltr",
    speechLang: "es-ES",
    badge: "Chat Inteligente • Voz • Edición y Colorización con IA 🎨",
    heroPrefix: "Completa tus tareas y edita imágenes con",
    heroDesc:
      "Escribe tu pregunta, habla por el micrófono o sube cualquier imagen para editarla o colorearla al instante. Todo el poder de la IA por solo $7.99/mes.",
    upgradeBtn: "⚡ Mejorar a PRO",
    signInBtn: "Iniciar sesión",
    proBannerTitle: "💎 Nexora PRO Ilimitado — Ahorra más del 60%",
    proBannerSub: "Mensajes ilimitados • Edición de imágenes IA • Voz",
    proBannerCta: "Suscribirse ($7.99) →",
    placeholderDefault: "Pregunta o sube una imagen 🖼️ para editarla...",
    placeholderImage: "Describe cómo quieres editar la imagen...",
    placeholderListening: "Escuchando tu voz... Habla ahora",
    sendBtn: "Enviar",
    imageReadyTitle: "Imagen lista para editar 🎨",
    imageReadySub: "Escribe tu edición abajo y pulsa Enviar",
    downloadImg: "⬇️ Descargar imagen editada",
    listenBtn: "🔊 Escuchar",
    copyBtn: "📋 Copiar",
    copiedBtn: "✅ Copiado",
    loadingText: "Nexora AI está procesando...",
    quickPrompts: [
      {
        icon: "🎨",
        title: "Edición y colorización con IA",
        desc: "Sube una imagen y describe el cambio",
        prompt: "Coloréala con colores vibrantes y profesionales",
      },
      {
        icon: "🚀",
        title: "Plan de marketing en 7 días",
        desc: "Estrategia rápida para conseguir clientes",
        prompt: "Escribe un plan de marketing práctico de 7 días para conseguir los primeros 100 clientes.",
      },
      {
        icon: "✍️",
        title: "Ideas para TikTok y Reels",
        desc: "Videos cortos con ganchos virales",
        prompt: "Dame 5 ideas de videos cortos (Reels / TikTok) con un gancho fuerte en los primeros 3 segundos.",
      },
      {
        icon: "🌐",
        title: "Traducción y redacción profesional",
        desc: "Mejora correos y textos formales",
        prompt: "Reescribe este texto de forma profesional y persuasiva:",
      },
    ],
  },
  tr: {
    code: "tr",
    label: "Türkçe",
    flag: "🇹🇷",
    dir: "ltr",
    speechLang: "tr-TR",
    badge: "Akıllı Sohbet • Ses • Yapay Zeka Görsel Düzenleme & Renklendirme 🎨",
    heroPrefix: "İşlerinizi tamamlayın ve görselleri düzenleyin:",
    heroDesc:
      "Sorunuzu yazın, mikrofonla konuşun veya anında düzenlemek ve renklendirmek için bir görsel yükleyin. Ayda $20 yerine sadece $7.99!",
    upgradeBtn: "⚡ PRO'ya Geç",
    signInBtn: "Giriş Yap",
    proBannerTitle: "💎 Sınırsız Nexora PRO — %60'tan fazla tasarruf edin",
    proBannerSub: "Sınırsız mesaj • Yapay Zeka Görsel Düzenleme • Sesli Sohbet",
    proBannerCta: "Şimdi Abone Ol ($7.99) →",
    placeholderDefault: "Bir şey sorun veya düzenlemek için görsel yükleyin 🖼️...",
    placeholderImage: "Görsel düzenlemesini yazın (örn: canlı renklerle renklendir)...",
    placeholderListening: "Sesiniz dinleniyor... Şimdi konuşun",
    sendBtn: "Gönder",
    imageReadyTitle: "Görsel düzenlemeye hazır 🎨",
    imageReadySub: "Aşağıya düzenlemeyi yazıp Gönder'e basın",
    downloadImg: "⬇️ Düzenlenen Görseli İndir",
    listenBtn: "🔊 Dinle",
    copyBtn: "📋 Kopyala",
    copiedBtn: "✅ Kopyalandı",
    loadingText: "Nexora AI isteğinizi işliyor...",
    quickPrompts: [
      {
        icon: "🎨",
        title: "Yapay Zeka Görsel Renklendirme",
        desc: "Görsel yükleyin ve istediğiniz düzenlemeyi yazın",
        prompt: "Canlı ve profesyonel renklerle renklendir",
      },
      {
        icon: "🚀",
        title: "7 Günlük Pazarlama Planı",
        desc: "İşiniz için hızlı büyüme stratejisi",
        prompt: "Yeni bir girişimin ilk 100 müşterisini kazanması için 7 günlük pratik pazarlama planı yaz.",
      },
      {
        icon: "✍️",
        title: "TikTok ve Reels Fikirleri",
        desc: "Yüksek izlenme getiren kısa video fikirleri",
        prompt: "İlk 3 saniyede dikkat çeken 5 kısa video (Reels / TikTok) fikri ver.",
      },
      {
        icon: "🌐",
        title: "Profesyonel Çeviri ve Metin Yazımı",
        desc: "E-posta ve resmi metinleri geliştirin",
        prompt: "Bu metni profesyonel ve ikna edici bir dille yeniden yaz:",
      },
    ],
  },
  de: {
    code: "de",
    label: "Deutsch",
    flag: "🇩🇪",
    dir: "ltr",
    speechLang: "de-DE",
    badge: "KI-Chat • Sprache • KI-Bildbearbeitung & Kolorierung 🎨",
    heroPrefix: "Erledige Aufgaben und bearbeite Bilder mit",
    heroDesc:
      "Stelle deine Frage, sprich ins Mikrofon oder lade ein Bild hoch, um es sofort zu bearbeiten oder zu kolorieren. Volle KI-Power für nur 7,99 $/Monat.",
    upgradeBtn: "⚡ PRO-Upgrade",
    signInBtn: "Anmelden",
    proBannerTitle: "💎 Nexora PRO Unbegrenzt — Über 60 % sparen",
    proBannerSub: "Unbegrenzte Nachrichten • KI-Bildbearbeitung • Sprachchat",
    proBannerCta: "Jetzt abonnieren (7,99 $) →",
    placeholderDefault: "Frage stellen oder Bild 🖼️ zum Bearbeiten hochladen...",
    placeholderImage: "Beschreibe die gewünschte Bildbearbeitung...",
    placeholderListening: "Ich höre zu... Sprich jetzt",
    sendBtn: "Senden",
    imageReadyTitle: "Bild bereit zur Bearbeitung 🎨",
    imageReadySub: "Gib unten deine Änderung ein und klicke auf Senden",
    downloadImg: "⬇️ Bearbeitetes Bild herunterladen",
    listenBtn: "🔊 Anhören",
    copyBtn: "📋 Kopieren",
    copiedBtn: "✅ Kopiert",
    loadingText: "Nexora AI verarbeitet deine Anfrage...",
    quickPrompts: [
      {
        icon: "🎨",
        title: "KI-Bildbearbeitung & Kolorierung",
        desc: "Lade ein Bild hoch und beschreibe die Änderung",
        prompt: "Koloriere es mit lebendigen, professionellen Farben",
      },
      {
        icon: "🚀",
        title: "7-Tage-Marketingplan",
        desc: "Schnelle Wachstumsstrategie für dein Projekt",
        prompt: "Erstelle einen praktischen 7-Tage-Marketingplan, um die ersten 100 Kunden zu gewinnen.",
      },
      {
        icon: "✍️",
        title: "TikTok & Reels Ideen",
        desc: "Kurzvideo-Konzepte mit starkem Hook",
        prompt: "Gib mir 5 virale Reels / TikTok Video-Ideen mit einem starken 3-Sekunden-Hook.",
      },
      {
        icon: "🌐",
        title: "Professionelle Formulierung",
        desc: "E-Mails und Texte optimieren oder übersetzen",
        prompt: "Formuliere diesen Text professionell und überzeugend um:",
      },
    ],
  },
};

export default function Home() {
  const { user } = useUser();
  const [lang, setLang] = useState<LangCode>("ar");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [selectedImage, setSelectedImage] = useState<{
    preview: string;
    base64: string;
    mimeType: string;
  } | null>(null);
  const [lastUploadedImage, setLastUploadedImage] = useState<{
    base64: string;
    mimeType: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const t = LANGUAGES[lang];

  const baseCheckoutUrl =
    process.env.NEXT_PUBLIC_POLAR_CHECKOUT_URL ||
    "https://buy.polar.sh/polar_cl_cvCzGslngioczCDnJiLkUEp9DKgREH3t32ixQ2MK6ZT";
  const checkoutUrl = user
    ? `${baseCheckoutUrl}?customer_email=${encodeURIComponent(
        user.primaryEmailAddress?.emailAddress || ""
      )}&reference_id=${user.id}`
    : baseCheckoutUrl;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxDim = 1024;
        let width = img.width;
        let height = img.height;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);

        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.85);
        const base64 = compressedDataUrl.split(",")[1];
        const imgPayload = {
          preview: compressedDataUrl,
          base64,
          mimeType: "image/jpeg",
        };
        setSelectedImage(imgPayload);
        setLastUploadedImage({ base64, mimeType: "image/jpeg" });
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const toggleVoiceInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Browser does not support voice input. Please use Chrome, Edge, or Safari.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = t.speechLang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };

    recognition.start();
  };

  const speakText = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = /[\u0600-\u06FF]/.test(text) ? "ar-SA" : t.speechLang;
    window.speechSynthesis.speak(utterance);
  };

  const isFollowUpImageEdit = (text: string) => {
    if (!lastUploadedImage) return false;
    const keywords = [
      "لون",
      "لوّن",
      "تلوين",
      "الصورة",
      "الصوره",
      "عدل",
      "عدّل",
      "خلفية",
      "الخلفيه",
      "اضاءة",
      "إضاءة",
      "ارسم",
      "حولها",
      "حول",
      "color",
      "edit",
      "background",
      "image",
      "photo",
      "renk",
      "couleur",
      "farbe",
    ];
    return keywords.some((kw) => text.toLowerCase().includes(kw));
  };

  const sendMessage = async (customText?: string) => {
    const textToSend = (customText ?? input).trim();
    if ((!textToSend && !selectedImage) || loading) return;

    const currentImage = selectedImage;
    const targetImageData = currentImage
      ? { base64: currentImage.base64, mimeType: currentImage.mimeType }
      : isFollowUpImageEdit(textToSend)
      ? lastUploadedImage
      : null;

    const promptForUser = textToSend || t.quickPrompts[0].prompt;

    const updatedMessages: Message[] = [
      ...messages,
      {
        role: "user",
        content: promptForUser,
        image: currentImage?.preview,
      },
    ];
    setMessages(updatedMessages);
    setInput("");
    setSelectedImage(null);
    setLoading(true);

    try {
      if (targetImageData) {
        const res = await fetch("/api/image-edit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageBase64: targetImageData.base64,
            mimeType: targetImageData.mimeType,
            prompt: promptForUser,
          }),
        });

        const data = await res.json();
        if (data.error) {
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: `⚠️ ${data.error}` },
          ]);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              content: data.reply || "✨",
              image: data.image,
            },
          ]);
        }
      } else {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: updatedMessages,
            message: promptForUser,
            prompt: promptForUser,
          }),
        });

        const data = await res.json();
        const reply =
          data.reply || data.message || data.text || "Error receiving reply.";

        setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Connection error. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div
      dir={t.dir}
      className="min-h-screen bg-[#07090f] text-slate-100 flex flex-col relative overflow-hidden font-sans"
    >
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[130px]" />
        <div className="absolute top-1/3 -left-20 w-80 h-80 bg-cyan-500/15 rounded-full blur-[120px]" />
      </div>

      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07090f]/80 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-400 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/30 shrink-0">
              N
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-base sm:text-lg font-extrabold tracking-tight bg-gradient-to-l from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent">
                Nexora AI
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                PRO
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* زر تبديل اللغات العالمية */}
            <div className="relative flex items-center">
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => setLang(e.target.value as LangCode)}
                className="appearance-none bg-white/10 hover:bg-white/15 border border-white/15 text-slate-100 text-xs sm:text-sm font-semibold rounded-full px-3 py-1.5 sm:py-2 cursor-pointer focus:outline-none focus:border-indigo-400 transition"
              >
                {Object.values(LANGUAGES).map((item) => (
                  <option
                    key={item.code}
                    value={item.code}
                    className="bg-[#0d111c] text-white"
                  >
                    {item.flag} {item.label}
                  </option>
                ))}
              </select>
            </div>

            <a
              href={checkoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:brightness-110 transition shadow-lg shadow-purple-500/25 shrink-0"
            >
              <span>{t.upgradeBtn}</span>
              <span className="hidden sm:inline bg-black/25 px-2 py-0.5 rounded-full text-[11px]">
                $7.99/mo
              </span>
            </a>

            {!user ? (
              <SignInButton mode="modal">
                <button className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/15 transition shrink-0">
                  {t.signInBtn}
                </button>
              </SignInButton>
            ) : (
              <UserButton />
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 pt-6 pb-44 relative z-10 flex flex-col">
        {messages.length === 0 ? (
          <div className="my-auto py-8 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-cyan-300 mb-5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{t.badge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight max-w-2xl mb-4">
              {t.heroPrefix}{" "}
              <span className="bg-gradient-to-l from-indigo-400 via-purple-400 to-cyan-300 bg-clip-text text-transparent">
                Nexora AI
              </span>
            </h1>

            <p className="text-slate-400 text-sm sm:text-base max-w-xl mb-8 leading-relaxed">
              {t.heroDesc}
            </p>

            <div
              className={`grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full max-w-3xl mb-8 ${
                t.dir === "rtl" ? "text-right" : "text-left"
              }`}
            >
              {t.quickPrompts.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    if (idx === 0) {
                      fileInputRef.current?.click();
                    } else {
                      sendMessage(item.prompt);
                    }
                  }}
                  className={`p-4 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-indigo-400/40 transition-all duration-200 flex items-start gap-3.5 group ${
                    t.dir === "rtl" ? "text-right" : "text-left"
                  }`}
                >
                  <span className="text-2xl bg-white/5 p-2.5 rounded-xl group-hover:scale-110 transition">
                    {item.icon}
                  </span>
                  <div>
                    <h3 className="font-bold text-sm text-white group-hover:text-indigo-300 transition">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">{item.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="w-full max-w-3xl p-4 rounded-2xl bg-gradient-to-r from-indigo-950/60 via-purple-950/50 to-slate-900/60 border border-indigo-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className={t.dir === "rtl" ? "text-right" : "text-left"}>
                <p className="text-sm font-bold text-white">{t.proBannerTitle}</p>
                <p className="text-xs text-slate-300 mt-0.5">{t.proBannerSub}</p>
              </div>
              <a
                href={checkoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 px-5 py-2.5 rounded-xl bg-white text-slate-950 font-extrabold text-xs sm:text-sm hover:bg-indigo-100 transition"
              >
                {t.proBannerCta}
              </a>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.role === "user" ? "justify-start" : "justify-end"
                }`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed shadow-md ${
                    msg.role === "user"
                      ? "bg-indigo-600 text-white rounded-tr-sm"
                      : "bg-white/[0.06] border border-white/10 text-slate-100 rounded-tl-sm"
                  }`}
                >
                  {msg.image && (
                    <div className="mb-2.5">
                      <img
                        src={msg.image}
                        alt="AI"
                        className="max-h-72 rounded-xl border border-white/15 object-contain"
                      />
                      {msg.role === "assistant" && (
                        <a
                          href={msg.image}
                          download="nexora-edited-image.png"
                          className="inline-block mt-2 px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-bold hover:bg-emerald-500/30 transition"
                        >
                          {t.downloadImg}
                        </a>
                      )}
                    </div>
                  )}

                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {msg.role === "assistant" && (
                    <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-end gap-4">
                      <button
                        onClick={() => speakText(msg.content)}
                        className="text-[11px] text-slate-400 hover:text-cyan-300 transition"
                      >
                        {t.listenBtn}
                      </button>
                      <button
                        onClick={() => copyText(msg.content, idx)}
                        className="text-[11px] text-slate-400 hover:text-white transition"
                      >
                        {copiedIndex === idx ? t.copiedBtn : t.copyBtn}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-end">
                <div className="bg-white/[0.06] border border-white/10 rounded-2xl px-4 py-3 text-xs text-indigo-300 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" />
                  <span>{t.loadingText}</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      <div className="fixed bottom-0 inset-x-0 z-30 bg-gradient-to-t from-[#07090f] via-[#07090f]/95 to-transparent pt-6 pb-4 px-4">
        <div className="max-w-3xl mx-auto">
          {selectedImage && (
            <div className="mb-2 inline-flex items-center gap-3 bg-white/10 border border-indigo-400/40 rounded-2xl p-2 pr-3 backdrop-blur-xl">
              <img
                src={selectedImage.preview}
                alt="Preview"
                className="w-12 h-12 rounded-xl object-cover"
              />
              <div className="text-xs">
                <p className="text-white font-bold">{t.imageReadyTitle}</p>
                <p className="text-slate-300">{t.imageReadySub}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="px-2 py-1 text-xs text-rose-300 hover:text-rose-200"
              >
                ✕
              </button>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 bg-white/[0.07] border border-white/15 focus-within:border-indigo-400/60 rounded-2xl p-2 backdrop-blur-xl shadow-2xl"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-3 rounded-xl bg-white/10 hover:bg-indigo-500/30 text-slate-200 transition flex items-center justify-center shrink-0"
            >
              🖼️
            </button>

            <button
              type="button"
              onClick={toggleVoiceInput}
              className={`p-3 rounded-xl transition flex items-center justify-center shrink-0 ${
                isListening
                  ? "bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-500/40"
                  : "bg-white/10 hover:bg-white/20 text-slate-200"
              }`}
            >
              {isListening ? "⏹️" : "🎙️"}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                selectedImage
                  ? t.placeholderImage
                  : isListening
                  ? t.placeholderListening
                  : t.placeholderDefault
              }
              className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none"
            />

            <button
              type="submit"
              disabled={(!input.trim() && !selectedImage) || loading}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 disabled:opacity-40 text-white font-bold text-sm transition shrink-0"
            >
              {t.sendBtn}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}