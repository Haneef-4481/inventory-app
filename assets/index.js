const dropDowns = document.querySelectorAll(".drop-down");
dropDowns.forEach((dropDown) => {
  dropDown.addEventListener("click", (e) => {
    const option = e.target.closest(".option");
    dropDown.classList.toggle("hidden");
    if (option) {
      dropDown.querySelector(".drop-down-input").value =
        option.dataset.categoryId;
      dropDown.querySelector(".drop-down-top").textContent = option.textContent;
    }
  });
});

document.querySelectorAll("table").forEach((table) => {
  table.addEventListener("click", (e) => {
    const row = e.target.closest("tr");
    if (row){
      location.href=`/products/${row.dataset.id}`;
    }
  })
});