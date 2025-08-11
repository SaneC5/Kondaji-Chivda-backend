document.addEventListener("DOMContentLoaded", (event) => {
    // preloader
    const preloader = document.getElementById('preloader');
    preloader.style.display = 'none';
    document.body.style.position = 'static';

    // HEADER NAV IN MOBILE
    if (document.querySelector(".ul-header-nav")) {
        const ulSidebar = document.querySelector(".ul-sidebar");
        const ulSidebarOpener = document.querySelector(".ul-header-sidebar-opener");
        const ulSidebarCloser = document.querySelector(".ul-sidebar-closer");
        const ulMobileMenuContent = document.querySelector(".to-go-to-sidebar-in-mobile");
        const ulHeaderNavMobileWrapper = document.querySelector(".ul-sidebar-header-nav-wrapper");
        const ulHeaderNavOgWrapper = document.querySelector(".ul-header-nav-wrapper");

        function updateMenuPosition() {
            if (window.innerWidth < 992) {
                ulHeaderNavMobileWrapper.appendChild(ulMobileMenuContent);
            }

            if (window.innerWidth >= 992) {
                ulHeaderNavOgWrapper.appendChild(ulMobileMenuContent);
            }
        }

        updateMenuPosition();

        window.addEventListener("resize", () => {
            updateMenuPosition();
        });

        ulSidebarOpener.addEventListener("click", () => {
            ulSidebar.classList.add("active");
        });

        ulSidebarCloser.addEventListener("click", () => {
            ulSidebar.classList.remove("active");
        });


        // menu dropdown/submenu in mobile
        const ulHeaderNavMobile = document.querySelector(".ul-header-nav");
        const ulHeaderNavMobileItems = ulHeaderNavMobile.querySelectorAll(".has-sub-menu");
        ulHeaderNavMobileItems.forEach((item) => {
            if (window.innerWidth < 992) {
                item.addEventListener("click", () => {
                    item.classList.toggle("active");
                });
            }
        });
    }

    // header search in mobile start
    const ulHeaderSearchOpener = document.querySelector(".ul-header-search-opener");
    const ulHeaderSearchCloser = document.querySelector(".ul-search-closer");
    if (ulHeaderSearchOpener) {
        ulHeaderSearchOpener.addEventListener("click", () => {
            document.querySelector(".ul-search-form-wrapper").classList.add("active");
        });
    }

    if (ulHeaderSearchCloser) {
        ulHeaderSearchCloser.addEventListener("click", () => {
            document.querySelector(".ul-search-form-wrapper").classList.remove("active");
        });
    }
    // header search in mobile end

    // sticky header
    const ulHeader = document.querySelector(".to-be-sticky");
    if (ulHeader) {
        window.addEventListener("scroll", () => {
            if (window.scrollY > 80) {
                ulHeader.classList.add("sticky");
            } else {
                ulHeader.classList.remove("sticky");
            }
        });
    }

    // search category
    if (document.querySelector("#ul-header-search-category")) {
        new SlimSelect({
            select: '#ul-header-search-category',
            settings: {
                showSearch: false,
            }
        })
    }

    // // banner image slider
    // const bannerThumbSlider = new Swiper(".ul-banner-img-slider", {
    //     slidesPerView: 1,
    //     loop: true,
    //     autoplay: true,
    //     spaceBetween: 15,
    //     breakpoints: {
    //         992: {
    //             spaceBetween: 15,
    //         },
    //         1680: {
    //             spaceBetween: 26,
    //         },
    //         1700: {
    //             spaceBetween: 30,
    //         }
    //     }
    // });


    // // BANNER SLIDER
    // const bannerSlider = new Swiper(".ul-banner-slider", {
    //     slidesPerView: 1,
    //     loop: true,
    //     // effect: "fade",
    //     autoplay: true,
    //     thumbs: {
    //         swiper: bannerThumbSlider,
    //     },

    //     navigation: {
    //         nextEl: ".ul-banner-slider-nav .next",
    //         prevEl: ".ul-banner-slider-nav .prev",
    //     },
    // });

    // bannerThumbSlider.on('slideChange', function () {
    //     bannerSlider.slideTo(bannerThumbSlider.activeIndex);
    // });


    // products filtering 
    if (document.querySelector(".ul-filter-products-wrapper")) {
        mixitup('.ul-filter-products-wrapper');
    }


    // product slider
    new Swiper(".ul-products-slider-1", {
        slidesPerView: 3,
        loop: true,
        autoplay: true,
        spaceBetween: 15,
        navigation: {
            nextEl: ".ul-products-slider-1-nav .next",
            prevEl: ".ul-products-slider-1-nav .prev",
        },
        breakpoints: {
            0: {
                slidesPerView: 1,
            },
            480: {
                slidesPerView: 2,
            },
            992: {
                slidesPerView: 3,
            },
            1200: {
                spaceBetween: 20,
            },
            1400: {
                spaceBetween: 22,
            },
            1600: {
                spaceBetween: 26,
            },
            1700: {
                spaceBetween: 30,
            }
        }
    });

    // product slider
    new Swiper(".ul-products-slider-2", {
        slidesPerView: 3,
        loop: true,
        autoplay: true,
        spaceBetween: 15,
        navigation: {
            nextEl: ".ul-products-slider-2-nav .next",
            prevEl: ".ul-products-slider-2-nav .prev",
        },
        breakpoints: {
            0: {
                slidesPerView: 1,
            },
            480: {
                slidesPerView: 2,
            },
            992: {
                slidesPerView: 3,
            },
            1200: {
                spaceBetween: 20,
            },
            1400: {
                spaceBetween: 22,
            },
            1600: {
                spaceBetween: 26,
            },
            1700: {
                spaceBetween: 30,
            }
        }
    });

    // flash sale slider\
    new Swiper(".ul-flash-sale-slider", {
        slidesPerView: 1,
        loop: true,
        autoplay: true,
        spaceBetween: 15,
        breakpoints: {
            480: {
                slidesPerView: 2,
            },
            768: {
                slidesPerView: 3,
            },
            992: {
                slidesPerView: 4,
            },
            1200: {
                spaceBetween: 20,
                slidesPerView: 4,
            },
            1680: {
                spaceBetween: 26,
                slidesPerView: 4,
            },
            1700: {
                spaceBetween: 30,
                slidesPerView: 4,
            }
        }
    })



    // gallery slider
    new Swiper(".ul-gallery-slider", {
        slidesPerView: 2.2,
        loop: true,
        autoplay: true,
        centeredSlides: true,
        spaceBetween: 15,
        breakpoints: {
            480: {
                slidesPerView: 3.4,
            },
            576: {
                slidesPerView: 4,
            },
            768: {
                slidesPerView: 5,
            },
            992: {
                spaceBetween: 20,
                slidesPerView: 5.5,
            },
            1680: {
                spaceBetween: 26,
                slidesPerView: 5.5,
            },
            1700: {
                spaceBetween: 30,
                slidesPerView: 5.5,
            }
        }
    });

    // product page price filter
    var priceFilterSlider = document.getElementById('ul-products-price-filter-slider');

    if (priceFilterSlider) {
        noUiSlider.create(priceFilterSlider, {
            start: [20, 80],
            connect: true,
            range: {
                'min': 0,
                'max': 100
            }
        });
    }

    // product details slider
    new Swiper(".ul-product-details-img-slider", {
        slidesPerView: 1,
        loop: true,
        autoplay: true,
        spaceBetween: 0,
        navigation: {
            nextEl: "#ul-product-details-img-slider-nav .next",
            prevEl: "#ul-product-details-img-slider-nav .prev",
        },
    });

    // search category
    if (document.querySelector("#ul-checkout-country")) {
        new SlimSelect({
            select: '#ul-checkout-country',
            settings: {
                showSearch: false,
                contentLocation: document.querySelector('.ul-checkout-country-wrapper')
            }
        })
    }

    // sidebar products slider
    new Swiper(".ul-sidebar-products-slider", {
        slidesPerView: 1,
        loop: true,
        autoplay: true,
        spaceBetween: 30,
        navigation: {
            nextEl: ".ul-sidebar-products-slider-nav .next",
            prevEl: ".ul-sidebar-products-slider-nav .prev",
        },
        breakpoints: {
            1400: {
                slidesPerView: 2,
            }
        }
    });


    // quantity field
    if (document.querySelector(".ul-product-quantity-wrapper")) {
        const quantityWrapper = document.querySelectorAll(".ul-product-quantity-wrapper");

        quantityWrapper.forEach((item) => {
            const quantityInput = item.querySelector(".ul-product-quantity");
            const quantityIncreaseButton = item.querySelector(".quantityIncreaseButton");
            const quantityDecreaseButton = item.querySelector(".quantityDecreaseButton");

            quantityIncreaseButton.addEventListener("click", function () {
                quantityInput.value = parseInt(quantityInput.value) + 1;
            });
            quantityDecreaseButton.addEventListener("click", function () {
                if (quantityInput.value > 1) {
                    quantityInput.value = parseInt(quantityInput.value) - 1;
                }
            });
        })
    }

    // parallax effect
    const parallaxImage = document.querySelector(".ul-video-cover");

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                window.addEventListener("scroll", parallaxEffect);
                parallaxEffect(); // Initialize position
            } else {
                window.removeEventListener("scroll", parallaxEffect);
            }
        });
    });

    if (parallaxImage) {
        observer.observe(parallaxImage);
    }

    function parallaxEffect() {
        const rect = parallaxImage.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        const imageCenter = rect.top + rect.height / 2;
        const viewportCenter = windowHeight / 2;

        // Calculate offset from viewport center
        const offset = (imageCenter - viewportCenter) * -0.5; // Adjust speed with multiplier

        parallaxImage.style.transform = `translateY(${offset}px)`;
    }


    // -------------------------------
    // REALTICS JS
    // -------------------------------    

    // testimonial slider
    new Swiper(".ul-inner-testimonial-slider", {
        slidesPerView: 1,
        loop: true,
        autoplay: true,
        spaceBetween: 15,
        pagination: {
            el: ".ul-inner-testimonial-slider-pagination",
            type: "progressbar",
        },
        navigation: {
            prevEl: ".ul-inner-testimonial-slider-prev",
            nextEl: ".ul-inner-testimonial-slider-next",
        },
        breakpoints: {
            576: {
                slidesPerView: 2,
            },
            992: {
                spaceBetween: 20,
                slidesPerView: 3,
            },
            1200: {
                spaceBetween: 20,
                slidesPerView: 3,
            },
            1680: {
                slidesPerView: 3,
                spaceBetween: 26,
            },
            1700: {
                slidesPerView: 3,
                spaceBetween: 30,
            }
        }
    });

    // wow js - animation on scroll
    new WOW({}).init();

    new Swiper(".ul-features-slider", {
        slidesPerView: 1,
        loop: true,
        autoplay: true,
        spaceBetween: 15,
        pagination: {
            el: ".ul-features-slider-pagination",
            type: "progressbar",
        },
        navigation: {
            prevEl: ".ul-features-slider-prev",
            nextEl: ".ul-features-slider-next",
        },
        breakpoints: {
            480: {
                slidesPerView: 2,
            },
            576: {
                spaceBetween: 15,
                slidesPerView: 3,
            },
            1200: {
                spaceBetween: 20,
                slidesPerView: 3,
            },
            1680: {
                slidesPerView: 3,
                spaceBetween: 26,
            },
            1700: {
                slidesPerView: 3,
                spaceBetween: 30,
            }
        }
    });

    // projects filters
    const projectFilterSelect = document.querySelectorAll(".ul-projects-search-filters select");
    if (projectFilterSelect) {
        projectFilterSelect.forEach(selectInput => {
            new SlimSelect({
                select: selectInput,
                settings: {
                    showSearch: false,
                    contentLocation: document.querySelector('.ul-projects-search-filters')
                }
            })
        });
    }

    // project search filters
    const projectSearchFiltersExpandBtn = document.querySelector(".ul-projects-search-filters-expand-btn");
    if (projectSearchFiltersExpandBtn) {
        projectSearchFiltersExpandBtn.addEventListener("click", function () {
            document.querySelector(".ul-projects-search-filters").classList.toggle("expanded");
        })
    }


    // project details img slider
    var ulProjectDetailsImgSlider = new Swiper(".ul-project-details-img-slider-thumb", {
        spaceBetween: 24,
        slidesPerView: 4,
        freeMode: true,
        watchSlidesProgress: true,
        autoplay: true,
        loop: true,
        navigation: {
            nextEl: ".ul-project-details-img-slider-thumb-nav .next",
            prevEl: ".ul-project-details-img-slider-thumb-nav .prev",
        },
        breakpoints: {
            0: {
                spaceBetween: 15,
                slidesPerView: 2,
            },
            480: {
                slidesPerView: 3,
                spaceBetween: 15,
            },
            768: {
                slidesPerView: 4,
                spaceBetween: 15,
            },
            992: {
                spaceBetween: 16,
            },
            1200: {
                spaceBetween: 18,
            },
            1600: {
                spaceBetween: 24,
            }
        }
    });

    new Swiper(".ul-project-details-img-slider", {
        autoplay: true,
        loop: true,
        thumbs: {
            swiper: ulProjectDetailsImgSlider,
        },
    });


    const reviewHighlightSelect = document.querySelector(".review-highlight-point");
    if (reviewHighlightSelect) {
        new SlimSelect({
            select: reviewHighlightSelect.querySelector("select"),
            settings: {
                showSearch: false,
                contentLocation: reviewHighlightSelect,
            },
            cssClasses: {
                option: "ul-option",
            }
        })
    }



    // banner slider
    const bannerAddressSlider = new Swiper(".ul-banner-address-slider", {
        slidesPerView: 1,
        loop: true,
        autoplay: true,
    });

    new Swiper(".ul-banner-slider", {
        slidesPerView: 1,
        loop: true,
        // autoplay: true,
        spaceBetween: 0,
        navigation: {
            nextEl: ".ul-banner-slider-nav .next",
            prevEl: ".ul-banner-slider-nav .prev",
        },
        pagination: {
            el: ".ul-banner-slider-pagination",
            clickable: true,
            renderBullet: function (index, className) {
                const slideNumber = String(index + 1).padStart(2, '0'); // Format to '01', '02', etc.
                return `<span class="${className}">${slideNumber}</span>`;
            },
        },
        thumbs: {
            swiper: bannerAddressSlider,
        },
    });

    // homepage search filters
    const propertyFilterSelect = document.querySelectorAll(".ul-property-filter-search-form .form-group");
    if (propertyFilterSelect) {
        propertyFilterSelect.forEach(formGroup => {
            new SlimSelect({
                select: formGroup.querySelector("select"),
                settings: {
                    showSearch: false,
                    // contentLocation: document.querySelector('.ul-property-filter-search-form .form-group'),
                },
                cssClasses: {
                    option: "ul-option",
                }
            })
        });
    }


    // featured properties slider
    new Swiper(".ul-featured-properties-slider", {
        slidesPerView: 4,
        loop: true,
        autoplay: true,
        navigation: {
            nextEl: ".ul-featured-properties-slider-nav .next",
            prevEl: ".ul-featured-properties-slider-nav .prev",
        },
        breakpoints: {
            0: {
                slidesPerView: 1,
            },
            480: {
                slidesPerView: 2,
            },
            992: {
                slidesPerView: 3,
            },
            1400: {
                slidesPerView: 4,
            }
        }
    });

    // facilities slider
    new Swiper(".ul-facilities-img-slider", {
        slidesPerView: "auto",
        spaceBetween: 20,
        loop: true,
        autoplay: true,
        navigation: {
            nextEl: ".ul-facilities-img-slider-nav .next",
            prevEl: ".ul-facilities-img-slider-nav .prev",
        }
    });


    // sidebar slider
    new Swiper(".ul-sidebar-slider", {
        slidesPerView: 1.8,
        spaceBetween: 30,
        loop: true,
        autoplay: true,
        navigation: {
            nextEl: ".ul-sidebar-slider-nav .next",
            prevEl: ".ul-sidebar-slider-nav .prev",
        },
        breakpoints: {
            0: {
                slidesPerView: 1,
            },
            1400: {
                slidesPerView: 1.8,
                spaceBetween: 30,
            }
        }
    });


    // ----------
    // --- Restics JS
    // ----------

    // banner image slider
    const bannerImgSlider = new Swiper(".ul-banner-img-slider", {
        slidesPerView: 1,
        loop: true,
        autoplay: true,
        effect: "fade",
        spaceBetween: 0,
        navigation: {
            nextEl: ".ul-banner-img-slider-nav .next",
            prevEl: ".ul-banner-img-slider-nav .prev",
        },
        pagination: {
            el: ".ul-banner-img-slider-dots",
            clickable: true,
            renderBullet: function (index, className) {
                const slideNumber = String(index + 1).padStart(2, '0'); // Format to '01', '02', etc.
                return `<span class="${className}">${slideNumber}</span>`;
            },
        },
    });

    // banner txt slider
    const bannerTxtSlider = new Swiper(".ul-banner-txt-slider", {
        slidesPerView: 1,
        loop: true,
        autoplay: true,
        spaceBetween: 0,
        pagination: {
            el: ".ul-banner-txt-slider-pagination",
            type: "progressbar",
        },
        navigation: {
            nextEl: ".ul-banner-txt-slider-nav .next",
            prevEl: ".ul-banner-txt-slider-nav .prev",
        },
        controller: {
            control: bannerImgSlider,
        }
    });

    // foods slider
    new Swiper(".ul-foods-slider", {
        slidesPerView: 6,
        spaceBetween: 20,
        // loop: true,
        autoplay: true,
        pagination: {
            el: ".ul-foods-slider-pagination",
            clickable: true,
        },
        breakpoints: {
            0: {
                slidesPerView: 1.2,
                centeredSlides: true,
            },
            480: {
                slidesPerView: 1.7,
                centeredSlides: true,
            },
            576: {
                slidesPerView: 2,
            },
            768: {
                slidesPerView: 3,
            },
            1200: {
                slidesPerView: 4,
                spaceBetween: 20,
            },
            1400: {
                slidesPerView: 4,
            },
            1680: {
                slidesPerView: 4,
                spaceBetween: 27,
            },
            1700: {
                slidesPerView: 4,
                spaceBetween: 30,
            }
        }
    });

    // menus title slider
    if (document.querySelector(".ul-menus-title-slider")) {
        new Splide('.ul-menus-title-slider', {
            arrows: false,
            pagination: false,
            type: 'loop',
            drag: 'free',
            focus: 'center',
            perPage: 9,
            autoWidth: true,
            gap: "clamp(12px,2.89vw,55px)",
            autoScroll: {
                speed: 1.5,
            },
        }).mount(window.splide.Extensions);
    };

    // booking form service type
    const bookingServiceTypeWrapper = document.querySelector(".service-type-wrapper");
    if (bookingServiceTypeWrapper) {
        new SlimSelect({
            select: bookingServiceTypeWrapper.querySelector("select"),
            settings: {
                showSearch: false,
                // contentLocation: bookingServiceTypeWrapper,
            },
            cssClasses: {
                option: "ul-option",
            }
        })
    }

    // testimonial slider
    const testimonialReviewerSlider = new Swiper(".ul-testimonial-reviewer-slider", {
        slidesPerView: 3,
        spaceBetween: 20,
        loop: true,
        autoplay: true,
        navigation: {
            prevEl: ".ul-testimonial-reviewer-slider-nav .prev",
            nextEl: ".ul-testimonial-reviewer-slider-nav .next",
        },
    });
    const testimonialSlider = new Swiper(".ul-testimonial-slider", {
        slidesPerView: 1,
        spaceBetween: 30,
        loop: true,
        autoplay: true,
        navigation: {
            prevEl: ".ul-testimonial-slider-nav .prev",
            nextEl: ".ul-testimonial-slider-nav .next",
        },
        breakpoints: {
            0: {
                slidesPerView: 1,
            },
            768: {
                spaceBetween: 20,
            },
            992: {
                spaceBetween: 27,
            },
            1800: {
                spaceBetween: 30
            }
        },
        thumbs: {
            swiper: testimonialReviewerSlider
        }
    });

    // about page partners slider
    new Swiper(".ul-partners-slider", {
        slidesPerView: 2,
        loop: true,
        autoplay: true,
        spaceBetween: 30,
        breakpoints: {
            480: {
                slidesPerView: 3,
            },
            768: {
                slidesPerView: 4,
            },
            992: {
                slidesPerView: 5,
            },
            1200: {
                slidesPerView: 5,
                spaceBetween: 90,
            }
        }
    });

    // team slider
    // new Swiper(".ul-chef-slider", {
    //     slidesPerView: 3,
    //     loop: true,
    //     autoplay: true,
    //     spaceBetween: 30,
    //     navigation: {
    //         nextEl: ".ul-chef-slider-nav .next",
    //         prevEl: ".ul-chef-slider-nav .prev",
    //     },
    //     breakpoints: {
    //         0: {
    //             slidesPerView: 1,
    //         },
    //         480: {
    //             slidesPerView: 2,
    //             spaceBetween: 20,
    //         },
    //         768: {
    //             slidesPerView: 3,
    //             spaceBetween: 25,
    //         },
    //         992: {
    //             slidesPerView: 3,
    //             spaceBetween: 25,
    //         },
    //         1600: {
    //             slidesPerView: 4,
    //             spaceBetween: 26,
    //         },
    //         1700: {
    //             slidesPerView: 3,
    //             spaceBetween: 30,
    //         }
    //     }
    // });

    // booking-guest-select
    const bookingGuestSelect = document.querySelector("#booking-guest-select");
    if (bookingGuestSelect) {
        new SlimSelect({
            select: bookingGuestSelect,
            settings: {
                showSearch: false,
            },
            cssClasses: {
                option: "ul-option",
            }
        })
    }

    // contact page form subject select
    if (document.querySelector("#jo-contact-subject")) {
        new SlimSelect({
            select: '#jo-contact-subject',
            settings: {
                showSearch: false,
                contentLocation: document.querySelector('.select-wrapper'),
            }
        })
    }

    // booking date picker homepage
    if (document.querySelector(".date-input") || document.querySelector(".time-input")) {
        flatpickr(".date-input", {
        });

        // booking time picker homepage
        flatpickr(".time-input", {
            enableTime: true,
            noCalendar: true,
            dateFormat: "H:i",
        });
    }

    //STORE LOCATOR
    const storeData = [
        {
          region: "Nashik",
          location: "Nashik Road",
          franchiseName: "Kondaji Chiwda",
          timing: "10:00 am - 9:30 pm",
          contact: "+91-9373776767",
          address: "Shop 6, Pune Rd, General Vaidya Nagar, Nashik, Maharashtra 420011",
          lat: 19.99339455598582,
          lng: 73.79758732248324
        },
        {
          region: "Nashik",
          location: "Bhadrakali",
          franchiseName: "Kondaji Chivda",
          timing: "10:00 am - 9:30 pm",
          contact: "+91-9123456780",
          address: "1140, Bhadrakali, Market, Nashik, Maharashtra 422001",
          lat: 20.00132333879101,
          lng: 73.78973480923538
        },
        {
          region: "Nashik",
          location: "Trimurti-Cidco",
          franchiseName: "Kondaji Chivda",
          timing: "10:00 am - 9:30 pm",
          contact: "+91-9123456780",
          address: "Trimurti - CIDCO Rd, Shivshakti Nagar, Nashik, Maharashtra 422007",
          lat: 19.983862376424213,
          lng: 73.75673264482411
        },
        {
          region: "Nashik",
          location: "Old Agra Road",
          franchiseName: "Kondaji Chivda",
          timing: "10:00 am - 9:30 pm",
          contact: "+91-9123456780",
          address: "Parag Plaza, Old Agra Road, Old Agra Road, Old Agra Rd, Nashik, Maharashtra 422001",
          lat: 19.991863531913936,
          lng: 73.7922361800938
        },
        {
          region: "Nashik",
          location: "Railway Station",
          franchiseName: "Kondaji Chivda",
          timing: "10:00 am - 9:30 pm",
          contact: "+91-9123456780",
          address: "Shop No 1 Railway Station, Nashik Road, Nashik, Maharashtra 422214",
          lat: 19.9479484885343,
          lng: 73.841539232196
        },
        {
          region: "Rest of Nashik",
          location: "Pune",
          franchiseName: "Kondaji Chivda Store",
          timing: "10:00 am - 10:00 pm",
          contact: "+91-9988776655",
          address: "160, NC Kelkar Road, Pate - Sampada, Shaniwar Peth, Pune",
          lat: 18.51673896374824,
          lng: 73.85363758663384
        },
        {
          region: "Rest of Nashik",
          location: "Pune",
          franchiseName: "Kondaji Chivda Distributor",
          timing: "10:00 am - 10:00 pm",
          contact: "+91-9988776655",
          address: "Shop No. 1, Opposite Bhivra Lodge, 616 Shaniwar Peth, Pune",
          lat: 18.506396518195004,
          lng: 73.84335803182913
        },
        {
          region: "Rest of Nashik",
          location: "Pune",
          franchiseName: "Kondaji Chivda",
          timing: "10:00 am - 10:00 pm",
          contact: "+91-9988776655",
          address: "S.no.51/1B, Kodre Vasti, Mundhwa, Sasane Colony, Mayureshwar Colony, Mundhwa, Pune, Maharashtra 411036",
          lat: 18.52728791034919,
          lng: 73.92949004317843
        },
        {
          region: "Rest of Nashik",
          location: "Mumbai",
          franchiseName: "Kondaji Chivda",
          timing: "10:00 am - 10:00 pm",
          contact: "+91-9812345678",
          address: "Room No-4, Nirbadevi Mandir Road Front of Devraj Nivas, Penkarpada, Mira Road East, Mumbai, Maharashtra 401107",
          lat: 19.26510450622533,
          lng: 72.86859092926507
        }
      ];
      
      const regionLocations = storeData.reduce((acc, s) => {
        acc[s.region] = acc[s.region] || new Set();
        acc[s.region].add(s.location);
        return acc;
      }, {});
      
      const regionSelect = document.getElementById('region-select');
      const locationSelect = document.getElementById('location-select');
      const storesContainer = document.getElementById('stores');
      
      regionSelect.addEventListener('change', () => {
        const region = regionSelect.value;
        storesContainer.innerHTML = '';
        locationSelect.innerHTML = '<option value="">-- Select Location --</option>';
        locationSelect.innerHTML += '<option value="All">All</option>';
        if (!region) { locationSelect.disabled = true; return; }
        regionLocations[region].forEach(loc => {
          const opt = document.createElement('option');
          opt.value = loc;
          opt.textContent = loc;
          locationSelect.appendChild(opt);
        });
        locationSelect.disabled = false;
      });
      
      locationSelect.addEventListener('change', () => {
        const region = regionSelect.value;
        const loc = locationSelect.value;
        storesContainer.innerHTML = '';
        let filtered = [];
          if (loc === "All") {
            filtered = storeData.filter(s => s.region === region);
          } else {
            filtered = storeData.filter(s => s.region === region && s.location === loc);
          }
        if (!filtered.length) {
          storesContainer.textContent = 'No stores found.';
          return;
        }
        filtered.forEach(s => {
          const card = document.createElement('div');
          card.className = 'store-card';
          card.innerHTML = `
            <h3>${s.franchiseName}</h3>
            <p><strong>Location:</strong> ${s.location}</p>
            ${s.timing ? `<p><strong>Timing:</strong> ${s.timing}</p>` : ''}
            <p><strong>Contact:</strong> ${s.contact}</p>
            <p><strong>Address:</strong> ${s.address}</p>
            <iframe
                    class="map-frame"
                    src="https://www.google.com/maps?q=${encodeURIComponent(s.address)}&output=embed"
                    width="600" height="450" frameborder="0" style="border:0;"
                    allowfullscreen>
                </iframe>
                <div class="contact-btns">
                    <a href="tel:${s.contact.replace(/\D/g, '')}" class="call">Call <i class="flaticon-phone-call"></i></a>
                    <a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(s.address)}" target="_blank" class="directions">Get Directions <i class="flaticon-location"></i></a>
                </div>
          `;
          storesContainer.appendChild(card);
        });
      });
      if (regionSelect && locationSelect && storesContainer) {
        regionSelect.value = 'Nashik';
        regionSelect.dispatchEvent(new Event('change'));
        locationSelect.value = 'Bhadrakali';
        locationSelect.dispatchEvent(new Event('change'));
      }
      

});