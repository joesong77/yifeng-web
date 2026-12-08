import React, { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "./Excavator.css";

const endpoint = "https://yifeng-admin.pages.dev/api/equipment-rentals";
const categories = {
  summary: "總表",
  large: "大型怪手",
  small: "小型怪手",
  other: "其他器具",
};

function RentalPhotos({ item }) {
  const image = ({ url, alt }) => <img src={url} alt={alt || item.label} loading="lazy" />;
  if (item.images.length === 1) return image(item.images[0]);
  return (
    <Swiper
      className="excavator-carousel"
      modules={[A11y, Navigation, Pagination]}
      navigation
      pagination={{ clickable: true }}
      rewind
      a11y={{
        prevSlideMessage: "上一張",
        nextSlideMessage: "下一張",
        paginationBulletMessage: "前往第 {{index}} 張",
      }}
      aria-label={item.label + "照片"}
    >
      {item.images.map((photo, index) => (
        <SwiperSlide key={index}>{image(photo)}</SwiperSlide>
      ))}
    </Swiper>
  );
}

export default function Excavator() {
  const [tab, setTab] = useState("summary");
  const [rentals, setRentals] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setError(false);
    async function load() {
      try {
        const response = await fetch(endpoint, { signal: controller.signal });
        if (!response.ok) throw new Error("Rental request failed");
        const result = await response.json();
        if (!Array.isArray(result.rentals)) throw new Error("Invalid rental data");
        if (!controller.signal.aborted) setRentals(result.rentals);
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }
    load();
    return () => controller.abort();
  }, [attempt]);

  const activeRentals = rentals?.filter((item) => item.category === tab);

  return (
    <div className="excavator-container">
      <div className="excavator-tabs">
        {Object.entries(categories).map(([key, label]) => (
          <button key={key} type="button" className={tab === key ? "active" : ""}
            aria-pressed={tab === key} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>
      <h2 className="excavator-title">機具租賃｜{categories[tab]}</h2>
      {error ? (
        <div className="excavator-status" role="alert">
          無法載入機具租賃資料 <button type="button" onClick={() => setAttempt(attempt + 1)}>重試</button>
        </div>
      ) : !activeRentals ? (
        <p className="excavator-status" role="status">載入中…</p>
      ) : activeRentals.length === 0 ? (
        <p className="excavator-status">此分類目前沒有資料。</p>
      ) : (
        <div className={tab === "summary" ? "excavator-summaries" : "excavator-grid"}>
          {activeRentals.map((item) => (
            <article key={item.id} className={tab === "summary" ? "excavator-table-img-wrap" : "excavator-card"}>
              <RentalPhotos item={item} />
              {tab !== "summary" && <p>{item.label}</p>}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
