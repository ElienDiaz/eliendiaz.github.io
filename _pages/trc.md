---
layout: page
title: Teapot Rendering Competition
permalink: /trc
description: >
  <p> To be filled out <p/>

image: TeapotRenderingCompetition.png
image_circular: false
image_caption: <i> The Teapot Senate </i>, submitted to the 2025-2026 Academic Year's <a href=https://graphics.cs.utah.edu/trc/> Teapot Rendering Competition </a>.
        This was rendered using my very own path tracer, which I developed as part of the University of Utah's <a href=https://graphics.cs.utah.edu/courses/cs6620/fall2025/> Rendering with Ray Tracing <a/>
        course.

nav: false
nav_order: 4
display_categories:
horizontal: false
---

This is an example post with image galleries.

<div class="row mt-3">
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.html path="assets/img/elien.png" class="img-fluid rounded z-depth-1" %}
    </div>
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.html path="assets/img/elien.png" class="img-fluid rounded z-depth-1" %}
    </div>
</div>
<div class="caption">
    A simple, elegant caption looks good between image rows, after each row, or doesn't have to be there at all.
</div>

Images can be made zoomable.
Simply add `data-zoomable` to `<img>` tags that you want to make zoomable.

<div class="row mt-3">
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.html path="assets/img/elien.png" class="img-fluid rounded z-depth-1" zoomable=true %}
    </div>
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.html path="assets/img/elien.png" class="img-fluid rounded z-depth-1" zoomable=true %}
    </div>
</div>

The rest of the images in this post are all zoomable, arranged into different mini-galleries.

<div class="row mt-3">
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.html path="assets/img/elien.png" class="img-fluid rounded z-depth-1" zoomable=true %}
    </div>
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.html path="assets/img/elien.png" class="img-fluid rounded z-depth-1" zoomable=true %}
    </div>
    <div class="col-sm mt-3 mt-md-0">
        {% include figure.html path="assets/img/elien.png" class="img-fluid rounded z-depth-1" zoomable=true %}
    </div>
</div>
