
const baseUrl = new URL("./", window.location.href);

function resolvePath(path) {
  return new URL(
    path.replace(/^(\.\.\/)+/, ""),
    baseUrl
  ).href;
}

async function loadComponent(selector, filePath) {
  try {
    const response = await fetch(filePath);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const html = await response.text();

    const elements = document.querySelectorAll(
      /^[#.\[]/.test(selector) ? selector : `#${selector}`
    );

    if (elements.length === 0) {
      console.warn(`Елементи не знайдені: ${selector}`);
      return;
    }

    const template = document.createElement("template");
    template.innerHTML = html;

    template.content
      .querySelectorAll("[src], [href], [poster], [srcset]")
      .forEach((element) => {
        ["src", "href", "poster"].forEach((attr) => {
          const value = element.getAttribute(attr);

          if (value && !value.startsWith("#")) {
            element.setAttribute(attr, resolvePath(value));
          }
        });

        const srcset = element.getAttribute("srcset");

        if (srcset) {
          element.setAttribute(
            "srcset",
            srcset.split(",").map((item) => {
              const [url, ...params] = item.trim().split(/\s+/);

              return [resolvePath(url), ...params].join(" ");
            }).join(", ")
          );
        }
      });

    elements.forEach((element) => {
      element.replaceChildren(
        template.content.cloneNode(true)
      );
    });

  } catch (error) {
    console.error("Помилка завантаження:", filePath, error);
  }
}
