import { items } from "./data";

const components = document.getElementById("components");

const html = items
  .map((item) => {
    const articles = item.articles
      .map((article) => {
        return `<article>
            <h6>${article.title}</h6>
            <p>${article.description}</p>
            <b>Usage</b>
            <pre>${article.code}</pre>
            ${article.usage}
          </article>
          <hr/>`;
      })
      .join("");
    return `<section>
          <h3>${item.section}</h3>
          <hr/>
          ${articles}
        </section>`;
  })
  .join("");

components.innerHTML = html;
