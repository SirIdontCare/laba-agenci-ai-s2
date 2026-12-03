import { call } from "./call.mjs";

// Zdarzenie testowe: fikcyjna opinia klienta.
const event = {
  event_id: "evt-101",
  type: "nowa_opinia",
  data: {
    klient: "Irena Sowa",
    ocena: 2,
    tresc: "Kurs był ciekawy, ale kubek pękł po tygodniu i nikt nie odpisał na moją reklamację.",
  },
};

await call({
  baseUrl: "http://localhost:3000",
  path: "/api/webhook",
  secretName: "WEBHOOK_SECRET",
  method: "POST",
  body: event,
});
