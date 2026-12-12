"use client";

import React from "react";
import type { IngredientCategory } from "@/lib/types";

const INGREDIENT_ICON_MAP: Record<string, string> = {
  onion: "/images/ingredients/onion.png",
  garlic: "/images/ingredients/garlic.png",
  tomato: "/images/ingredients/tomato.png",
  potato: "/images/ingredients/potato.png",
  eggplant: "/images/ingredients/eggplant.png",
  "green-bean": "/images/ingredients/beans.png",
  carrot: "/images/ingredients/carrot.png",
  cucumber: "/images/ingredients/cucumber.png",
  mushroom: "/images/ingredients/mushroom.png",
  broccoli: "/images/ingredients/broccoli.png",
  spinach: "/images/ingredients/leafy-green.png",
  "sabzi-ghormeh": "/images/ingredients/herb.png",
  "sabzi-kuku": "/images/ingredients/herb.png",
  "sabzi-ash": "/images/ingredients/herb.png",
  "sabzi-polo": "/images/ingredients/herb.png",
  "sabzi-khordan": "/images/ingredients/herb.png",
  "bell-pepper": "/images/ingredients/bell-pepper.png",
  "lemon-fresh": "/images/ingredients/lemon.png",
  parsley: "/images/ingredients/herb.png",
  "lamb-stew": "/images/ingredients/meat.png",
  "ground-beef": "/images/ingredients/meat.png",
  "chicken-bone": "/images/ingredients/chicken.png",
  "chicken-breast": "/images/ingredients/chicken.png",
  "fish-fillet": "/images/ingredients/fish.png",
  egg: "/images/ingredients/egg.png",
  kashk: "/images/ingredients/milk.png",
  "feta-cheese": "/images/ingredients/cheese.png",
  butter: "/images/ingredients/butter.png",
  yogurt: "/images/ingredients/milk.png",
  milk: "/images/ingredients/milk.png",
  "red-kidney-bean": "/images/ingredients/beans.png",
  "pinto-bean": "/images/ingredients/beans.png",
  "split-pea": "/images/ingredients/beans.png",
  lentil: "/images/ingredients/beans.png",
  chickpea: "/images/ingredients/beans.png",
  "persian-rice": "/images/ingredients/rice.png",
  spaghetti: "/images/ingredients/spaghetti.png",
  "ash-noodle": "/images/ingredients/spaghetti.png",
  barley: "/images/ingredients/rice.png",
  "bread-sangak": "/images/ingredients/bread.png",
  breadcrumbs: "/images/ingredients/bread.png",
  "tomato-paste": "/images/ingredients/tomato.png",
  "pomegranate-paste": "/images/ingredients/salt.png",
  "dried-lime": "/images/ingredients/lemon.png",
  barberry: "/images/ingredients/herb.png",
  saffron: "/images/ingredients/herb.png",
  turmeric: "/images/ingredients/salt.png",
  "dried-mint": "/images/ingredients/herb.png",
  cinnamon: "/images/ingredients/salt.png",
  "salt-pepper": "/images/ingredients/salt.png",
  "cooking-oil": "/images/ingredients/oil.png",
  "olive-oil": "/images/ingredients/oil.png",
  "soy-sauce": "/images/ingredients/oil.png",
  sesame: "/images/ingredients/nut.png",
  walnut: "/images/ingredients/nut.png",
  raisin: "/images/ingredients/nut.png",
  date: "/images/ingredients/nut.png",
  apple: "/images/ingredients/apple.png",
  banana: "/images/ingredients/banana.png",
  honey: "/images/ingredients/honey.png",
  // Planner illustration keys
  soup: "/images/ingredients/soup.png",
  salad: "/images/ingredients/salad.png",
  "leafy-green": "/images/ingredients/leafy-green.png",
  curry: "/images/ingredients/curry.png",
  skewer: "/images/ingredients/skewer.png",
  rice: "/images/ingredients/rice.png",
  meat: "/images/ingredients/meat.png",
  chicken: "/images/ingredients/chicken.png",
  fish: "/images/ingredients/fish.png",
  cheese: "/images/ingredients/cheese.png",
  herb: "/images/ingredients/herb.png",
  beans: "/images/ingredients/beans.png",
  tea: "/images/ingredients/tea.png",
};

const CATEGORY_FALLBACK_ICON: Record<IngredientCategory, string> = {
  vegetables: "/images/ingredients/leafy-green.png",
  protein: "/images/ingredients/meat.png",
  "dairy-eggs": "/images/ingredients/milk.png",
  legumes: "/images/ingredients/beans.png",
  "grains-rice": "/images/ingredients/rice.png",
  "spices-condiments": "/images/ingredients/salt.png",
  other: "/images/ingredients/basket.png",
};

interface IngredientIconProps {
  ingredientId?: string;
  illustrationKey?: string;
  category?: IngredientCategory;
  alt: string;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  xs: "w-6 h-6 p-0.5 rounded-md",
  sm: "w-8 h-8 p-1 rounded-lg",
  md: "w-10 h-10 p-1.5 rounded-xl",
  lg: "w-12 h-12 p-2 rounded-xl",
};

export function IngredientIcon({
  ingredientId,
  illustrationKey,
  category = "other",
  alt,
  size = "md",
  className = "",
}: IngredientIconProps) {
  const key = illustrationKey || ingredientId;
  const src =
    (key && INGREDIENT_ICON_MAP[key]) ||
    CATEGORY_FALLBACK_ICON[category] ||
    "/images/ingredients/basket.png";

  return (
    <span
      className={`inline-flex items-center justify-center bg-[#f3ede3]/75 shrink-0 select-none ${sizeClasses[size]} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-contain"
        loading="eager"
      />
    </span>
  );
}
