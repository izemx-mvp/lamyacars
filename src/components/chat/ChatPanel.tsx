import { Link, useRouter } from "@tanstack/react-router";
import { RotateCcw, SendHorizontal, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Logo } from "@/components/layout/Header";
import { type Answer, type ChatLink, idle, respond, welcome } from "@/data/chatbot";
import { carImage, carName, formatPrice, getCar } from "@/lib/fleet";
import { WhatsAppIcon } from "./ChatWidget";

type Message = { id: number } & (
  { from: "visitor"; text: string } | { from: "bot"; answer: Answer }
);

const first: Message = { id: 0, from: "bot", answer: welcome };

const isPhone = () => !window.matchMedia("(min-width: 700px)").matches;

function AnswerLink({ link, onLeave }: { link: ChatLink; onLeave: () => void }) {
  const router = useRouter();
  if (link.kind === "page") {
    // Assistant links are plain addresses, so they may carry a search string.
    return (
      <a
        href={link.href}
        className="btn btn-line min-h-11 px-4 py-2 text-[15px]"
        onClick={(event) => {
          event.preventDefault();
          onLeave();
          router.history.push(link.href);
        }}
      >
        {link.label}
      </a>
    );
  }
  return (
    <a
      href={link.href}
      className={`btn min-h-11 px-4 py-2 text-[15px] ${link.kind === "whatsapp" ? "chat-whatsapp" : "btn-line"}`}
      {...(link.kind === "phone" ? {} : { target: "_blank", rel: "noopener noreferrer" })}
    >
      {link.kind === "whatsapp" && (
        <span className="size-5">
          <WhatsAppIcon />
        </span>
      )}
      {link.label}
    </a>
  );
}

function CarCard({ slug, onLeave }: { slug: string; onLeave: () => void }) {
  const car = getCar(slug);
  return (
    <li className="border-t border-line pt-3">
      <Link
        to="/car/$slug/"
        params={{ slug }}
        onClick={onLeave}
        className="grid grid-cols-[112px_1fr] items-center gap-3"
      >
        <span className="block bg-studio">
          <img
            src={carImage(car, 480)}
            alt=""
            width={480}
            height={270}
            className="aspect-video w-full object-cover mix-blend-multiply"
          />
        </span>
        <span className="leading-snug">
          <span className="car-name block font-semibold">{carName(car)}</span>
          <span className="price block text-[15px]">{formatPrice(car.pricePerDay)} par jour</span>
          <span className="link text-[15px]">Voir la voiture</span>
        </span>
      </Link>
    </li>
  );
}

export default function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const flow = useRef(idle);
  const nextId = useRef(1);
  const timer = useRef(0);
  const [messages, setMessages] = useState<Message[]>([first]);
  const [text, setText] = useState("");

  // A native modal dialog keeps the focus inside and closes with Escape.
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      if (!isPhone()) field.current?.focus();
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Shows the beginning of the last exchange, not the end of a long answer.
  useEffect(() => {
    const last = log.current?.querySelector<HTMLElement>("[data-last]");
    if (last && log.current && messages.length > 1) {
      log.current.scrollTo({ top: last.offsetTop - 16 });
    }
  }, [messages]);

  const send = (label: string, value?: string) => {
    if (!label.trim()) return;
    window.clearTimeout(timer.current);
    const turn = respond(flow.current, label, value);
    flow.current = turn.state;
    const question: Message = { id: nextId.current++, from: "visitor", text: label.trim() };
    const answer: Message = { id: nextId.current++, from: "bot", answer: turn.answer };
    setMessages((list) => [...list, question]);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(
      () => setMessages((list) => [...list, answer]),
      reduced ? 0 : 300,
    );
    // The clicked choice disappears: keep the focus in the conversation.
    if (value) log.current?.focus({ preventScroll: true });
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    send(text);
    setText("");
  };

  const restart = () => {
    window.clearTimeout(timer.current);
    flow.current = idle;
    setMessages([{ ...first, id: nextId.current++ }]);
    log.current?.scrollTo({ top: 0 });
  };

  const onLeave = () => {
    if (isPhone()) onClose();
  };

  const lastVisitor = messages.map((message) => message.from).lastIndexOf("visitor");

  return (
    <dialog
      ref={dialog}
      className="chat"
      aria-labelledby="chat-title"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && onClose()}
    >
      <div className="on-dark flex shrink-0 items-center gap-2 bg-asphalt py-2 pr-2 pl-5 text-white">
        <Logo height={38} />
        <h2 id="chat-title" className="flex-1 text-[15px] leading-tight">
          Assistant Lamyacars
        </h2>
        <button
          type="button"
          className="grid size-11 place-items-center"
          aria-label="Recommencer"
          title="Recommencer"
          onClick={restart}
        >
          <RotateCcw size={20} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="grid size-11 place-items-center"
          aria-label="Fermer l'assistant"
          onClick={onClose}
        >
          <X size={22} aria-hidden="true" />
        </button>
      </div>

      <div
        ref={log}
        role="log"
        aria-live="polite"
        aria-label="Conversation"
        tabIndex={0}
        data-lenis-prevent
        className="relative grid flex-1 content-start gap-5 overflow-y-auto overscroll-contain p-5 text-[16px] -outline-offset-4"
      >
        {messages.map((message, index) => {
          const isLast = index === messages.length - 1;
          const anchor = index === lastVisitor ? { "data-last": "" } : {};
          if (message.from === "visitor") {
            return (
              <p
                key={message.id}
                {...anchor}
                className="max-w-[85%] justify-self-end bg-asphalt px-3.5 py-2 break-words text-white"
              >
                <span className="sr-only">Vous : </span>
                {message.text}
              </p>
            );
          }
          const { answer } = message;
          return (
            <div key={message.id} className="grid gap-3">
              <div className="grid gap-2">
                {answer.text.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              {answer.cars && (
                <ul className="grid gap-3">
                  {answer.cars.map((slug) => (
                    <CarCard key={slug} slug={slug} onLeave={onLeave} />
                  ))}
                </ul>
              )}
              {answer.links && (
                <div className="flex flex-wrap gap-2">
                  {answer.links.map((link) => (
                    <AnswerLink key={link.label} link={link} onLeave={onLeave} />
                  ))}
                </div>
              )}
              {isLast && answer.choices && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {answer.choices.map((choice) => (
                    <button
                      key={choice.value}
                      type="button"
                      className="chat-choice"
                      onClick={() => send(choice.label, choice.value)}
                    >
                      {choice.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <form onSubmit={submit} className="flex shrink-0 gap-2 border-t border-line p-3">
        <input
          ref={field}
          className="input"
          aria-label="Votre question"
          placeholder="Écrivez votre question"
          autoComplete="off"
          maxLength={300}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button type="submit" className="btn btn-primary min-h-12 px-3.5 py-2" aria-label="Envoyer">
          <SendHorizontal size={20} aria-hidden="true" />
        </button>
      </form>
    </dialog>
  );
}
