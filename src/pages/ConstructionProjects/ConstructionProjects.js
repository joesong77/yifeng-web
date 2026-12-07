import React, { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import "./ConstructionProjects.css";

const projectsEndpoint = "https://yifeng-admin.pages.dev/api/projects";
const categories = [
    { id: "building", label: "建築工程" },
    { id: "civil", label: "土方工程" },
    { id: "infrastructure", label: "土木工程" },
    { id: "water", label: "水利工程" },
    { id: "conservation", label: "水保工程" },
    { id: "teardown", label: "拆除工程" },
    { id: "landscape", label: "景觀工程" },
    { id: "volunteer", label: "志工服務" },
];

function ConstructionProjects() {
    const [category, setCategory] = useState(categories[0]);
    const [projectCategories, setProjectCategories] = useState({});
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function loadProjects() {
            try {
                const response = await fetch(projectsEndpoint, { signal: controller.signal });
                if (!response.ok) throw new Error("Could not load projects");
                const data = await response.json();
                if (!data.categories || typeof data.categories !== "object" || Array.isArray(data.categories)) {
                    throw new Error("Invalid projects response");
                }
                if (!controller.signal.aborted) setProjectCategories(data.categories);
            } catch {
                if (!controller.signal.aborted) setFailed(true);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        loadProjects();
        return () => controller.abort();
    }, [attempt]);

    function retry() {
        setFailed(false);
        setLoading(true);
        setAttempt((value) => value + 1);
    }

    const current = projectCategories[category.id];
    const title = current?.title ?? `工程實績｜${category.label === "志工服務" ? category.label : `${category.label}實績`}`;
    const projects = current?.projects ?? [];

    return (
        <div className="projects-container">
            <div className="projects-tabs" role="group" aria-label="工程分類">
                {categories.map((item) => (
                    <button key={item.id} type="button"
                        className={item.id === category.id ? "active" : undefined}
                        aria-pressed={item.id === category.id}
                        onClick={() => setCategory(item)}>
                        {item.label}
                    </button>
                ))}
            </div>
            <h2 className="projects-title">{title}</h2>
            {loading && <div className="projects-loading" role="status">工程實績載入中…</div>}
            {failed && (
                <div className="projects-loading" role="alert">
                    <p>暫時無法載入工程實績。</p>
                    <button type="button" onClick={retry}>重新載入</button>
                </div>
            )}
            {!loading && !failed && projects.length === 0 && (
                <p className="projects-loading">此分類目前沒有工程實績。</p>
            )}
            {!loading && !failed && projects.map((project) => (
                <div key={project.id}>
                    <p className="subtitle">{project.title}</p>
                    {project.title1 && <p className="subtitle1">{project.title1}</p>}
                    <div className="image-grid">
                        {project.images.length > 0 ? (
                            <Swiper
                                className="project-swiper"
                                spaceBetween={10}
                                navigation
                                modules={[Navigation, Pagination]}
                                breakpoints={{
                                    320: { slidesPerView: 1 },
                                    640: { slidesPerView: 2 },
                                    1024: { slidesPerView: 3 },
                                    1440: { slidesPerView: 4 },
                                }}
                            >
                                {project.images.map((image, index) => {
                                    const src = new URL(image.url || image.src, projectsEndpoint).href;
                                    return (
                                        <SwiperSlide key={`${src}-${index}`} className="project-slide">
                                            <img src={src} alt={image.alt || project.title} loading="lazy" />
                                        </SwiperSlide>
                                    );
                                })}
                            </Swiper>
                        ) : (
                            <p className="no-images">尚無圖片</p>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}

export default ConstructionProjects;
