const STORAGE_KEY = "crumb-and-culture-recipes";

const defaultRecipes = [
  {
    baker: "Mara",
    title: "Ember Crust Sourdough",
    recipe:
      "520g bread flour, 390g water, 11g salt, 90g active starter. Four stretch-and-fold rounds, cold proof overnight, baked in a Dutch oven.",
    story:
      "I pushed fermentation slightly longer to get a softer tang and a lacquered crust. The trick was patience after shaping.",
    style: "Sourdough",
    hydration: "75",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80",
  },
  {
    baker: "Jonas",
    title: "Market Morning Focaccia",
    recipe:
      "600g flour, 480g water, 14g salt, 8g yeast, olive oil, rosemary, and flaky salt. Bulk rise until doubled, dimple hard before baking.",
    story:
      "This one was built for sharing. I let the dough relax longer than usual to keep the crumb open all the way to the corners.",
    style: "Focaccia",
    hydration: "80",
    image: "./images/focaccia-placeholder.svg",
  },
  {
    baker: "Elise",
    title: "Stone Mill Rye",
    recipe:
      "350g bread flour, 150g rye flour, 360g water, 10g salt, 100g levain, caraway optional. Baked darker for a fuller rye finish.",
    story:
      "The loaf finally opened up once I stopped under-proofing. A dusting of rye on the banneton gave it the bakery feel I wanted.",
    style: "Rye",
    hydration: "72",
    image:
      "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=900&q=80",
  },
];

const form = document.querySelector("#recipe-form");
const feed = document.querySelector("#recipe-feed");
const template = document.querySelector("#recipe-card-template");

function loadRecipes() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : defaultRecipes;
  } catch {
    return defaultRecipes;
  }
}

function saveRecipes(recipes) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
}

function createCard(recipe, index) {
  const node = template.content.firstElementChild.cloneNode(true);
  const imageWrap = node.querySelector(".recipe-image-wrap");
  const image = node.querySelector(".recipe-image");

  if (recipe.image) {
    image.src = recipe.image;
    image.alt = `${recipe.title} by ${recipe.baker}`;
    image.onerror = () => {
      image.src = "./images/focaccia-placeholder.svg";
    };
  } else {
    imageWrap.removeChild(image);
  }

  node.querySelector(".recipe-style").textContent = recipe.style;
  node.querySelector(".recipe-hydration").textContent = `${recipe.hydration}% hydration`;
  node.querySelector(".recipe-title").textContent = recipe.title;
  node.querySelector(".recipe-baker").textContent = `By ${recipe.baker}`;
  node.querySelector(".recipe-story").textContent = recipe.story;
  node.querySelector(".recipe-text").textContent = recipe.recipe;
  node.style.animationDelay = `${index * 90}ms`;

  return node;
}

function renderRecipes() {
  const recipes = loadRecipes();
  feed.innerHTML = "";
  recipes.forEach((recipe, index) => {
    feed.appendChild(createCard(recipe, index));
  });
}

function readImage(file) {
  return new Promise((resolve) => {
    if (!file) {
      resolve("");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const recipes = loadRecipes();
  const image = await readImage(formData.get("image"));

  const recipe = {
    baker: String(formData.get("baker")).trim(),
    title: String(formData.get("title")).trim(),
    recipe: String(formData.get("recipe")).trim(),
    story: String(formData.get("story")).trim(),
    style: String(formData.get("style")).trim(),
    hydration: String(formData.get("hydration")).trim(),
    image,
  };

  recipes.unshift(recipe);
  saveRecipes(recipes);
  renderRecipes();
  form.reset();
  document.querySelector("#community").scrollIntoView({ behavior: "smooth", block: "start" });
});

renderRecipes();
