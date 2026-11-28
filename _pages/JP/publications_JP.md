---
layout: page
section: research
permalink: /research_JP/
title: 研究発表
display_lang: JP
description: 
years_publication: [2026, 2025, 2024, 2023, 2022]
years_poster: [2026, 2025, 2024, 2023, 2022]
nav: true
nav_order: 1
---
{% if site.publication_layout == 'compact' %}
{% include compact-publications/page.html
   publications="査読付き論文" publications_id="学術雑誌論文会議論文"
   other_papers="プレプリント・その他の論文" presentations="ポスター発表・口頭発表" %}
{% else %}
<!-- _pages/publications.md -->


### **学術雑誌論文・会議論文**

<div class="publications">

{%- for y in page.years_publication %}
  <h2 class="year">{{y}}</h2>
  {% bibliography -f publication_JP -q @*[year_o={{y}}]* %}
{% endfor %}

</div>


### **ポスター発表・口頭発表**

<div class="publications">

{%- for y in page.years_poster %}
  <h2 class="year">{{y}}</h2>
  {% bibliography -f poster_JP -q @*[year={{y}}]* %}
{% endfor %}

</div>
{% endif %}
