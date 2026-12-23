const dropDowns = document.querySelectorAll(".drop-down");
dropDowns.forEach((dropDown) => {
  dropDown.addEventListener("click", (e) => {
    const option = e.target.closest(".option");
    if (option) {
      e.target.closest(".drop-down").querySelector(".drop-down-input").value =
        option.dataset.categoryId;
      console.log(option.dataset.categoryId);
    }
  });
});
