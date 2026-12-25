import { site } from "@/config/site";
import { places } from "@/lib/booking";
import { formatPrice } from "@/lib/fleet";

/** The excess for each type of car, in three columns. */
export function ExcessTiers() {
  const tiers = [
    ["Voiture économique", formatPrice(site.excess.economy)],
    ["Grand véhicule", formatPrice(site.excess.large)],
    ["Voiture de luxe", `dès ${formatPrice(site.excess.luxury)}`],
  ] as const;
  return (
    <dl className="tiers">
      {tiers.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd className="price">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function DeliveryTable() {
  return (
    <table className="fees">
      <caption className="sr-only">Frais de livraison par lieu</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Lieu</th>
          <th scope="col">Frais</th>
        </tr>
      </thead>
      <tbody>
        {places.map((place) => (
          <tr key={place.id}>
            <th scope="row">{place.label}</th>
            <td className="price">
              {place.fee === 0
                ? "Sans frais"
                : place.fee === null
                  ? "À confirmer"
                  : formatPrice(place.fee)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
