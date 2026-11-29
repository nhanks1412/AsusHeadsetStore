// GLOBAL FUNCTIONS: ADD TO CART & BUY NOW
window.addToCart = function (productId, quantity = 1) {
  const formData = new FormData();
  formData.append("product_id", productId);
  formData.append("quantity", quantity);

  fetch("api/api_add_to_cart.php", {
    method: "POST",
    body: formData,
  })
    .then((res) => res.json())
    .then((data) => {
      alert(data.message);

      if (data.status === "success") {
        const badges = document.querySelectorAll(".cart-badge");
        badges.forEach((badge) => (badge.innerText = data.total_items));
      } else if (data.status === "error" && data.message.includes("login")) {
        window.location.href = "login.html";
      }
    })
    .catch((err) => {
      console.error("Cart Error:", err);
      alert("Connection error when adding to cart!");
    });
};

window.buyNow = function (productId, quantity = 1) {
  const formData = new FormData();
  formData.append("product_id", productId);
  formData.append("quantity", quantity);

  fetch("api/api_add_to_cart.php", {
    method: "POST",
    body: formData,
  })
    .then((res) => res.json())
    .then((data) => {
      if (data.status === "success") {
        window.location.href = "cart.html";
      } else {
        alert(data.message);
        if (data.message.includes("login")) {
          window.location.href = "login.html";
        }
      }
    })
    .catch((err) => {
      console.error("Buy Now Error:", err);
      alert("Connection error when processing buy now!");
    });
};

window.addToCartFast = window.addToCart;
window.buyNowFast = window.buyNow;

document.addEventListener("DOMContentLoaded", function () {
  // 1. LOAD HERO BANNER DATA 
  const sliderTrack = document.getElementById("dynamicBannerSlider");
  if (sliderTrack) {
    fetch("api/api_get_banner.php")
      .then((res) => res.json())
      .then((data) => {
        if (data.status === "success" && data.data) {
          data.data.forEach((banner) => {
            const id = banner.BannerID;
            const heroBanner = document.getElementById("dynamicHeroBanner_" + id);

            if (heroBanner) {
              if (banner.BgImage) {
                heroBanner.style.backgroundImage = `url('${banner.BgImage}')`;
                heroBanner.style.backgroundSize = "cover";
                heroBanner.style.backgroundPosition = "center";
              }
              document.getElementById("dynamicHeroBadge_" + id).innerText = banner.BadgeText || "";
              document.getElementById("dynamicHeroTitle_" + id).innerText = banner.Headline || "";
              document.getElementById("dynamicHeroDesc_" + id).innerText = banner.Subtext || "";

              const btn = document.getElementById("dynamicHeroBtn_" + id);
              if (banner.BtnText) {
                btn.style.display = "inline-block";
                btn.innerText = banner.BtnText;
                btn.href = banner.BtnLink || "#";
              } else {
                btn.style.display = "none";
              }
            }
          });
        }
      })
      .catch((err) => console.error("Banner Load Error:", err));
  }

  // 2. LOAD FLASH SALE PRODUCTS
  const flashSaleContainer = document.getElementById("dynamicFlashSale");
  if (flashSaleContainer) {
    fetch("api/api_get_flash_sale.php")
      .then((res) => res.json())
      .then((data) => {
        if (data.status === "success" && data.data.length > 0) {
          flashSaleContainer.innerHTML = "";

          data.data.forEach((product) => {
            const discountPercent = Math.round(((product.OldPrice - product.Price) / product.OldPrice) * 100);

            let actionButtons = `
              <div class="card-action-btns">
                <button class="btn-cart-secondary" onclick="addToCart(${product.ProductID})">ADD TO CART</button>
                <button class="btn-gaming btn-buy-now-primary" onclick="buyNow(${product.ProductID})">BUY NOW</button>
              </div>
            `;
            if (parseInt(product.StockQuantity) <= 0) {
              actionButtons = `<button class="btn-gaming btn-out-of-stock" disabled>OUT OF STOCK</button>`;
            }

            const productCard = `
              <div class="product-card flash-sale-card">
                <div class="product-badge">-${discountPercent}%</div>
                
                <a href="product-detail.html?id=${product.ProductID}" class="flash-card-link">
                  <div class="product-image">
                    <img src="${product.ImageURL}" alt="${product.Name}" />
                  </div>
                </a>
                
                <div class="product-info">
                  <div class="flash-brand">${product.BrandLine || "ASUS"}</div>
                  
                  <a href="product-detail.html?id=${product.ProductID}" class="flash-title-link">
                    <h4 class="product-name">${product.Name}</h4>
                  </a>
                  
                  <div class="product-price">
                    <span class="price-current">$${parseFloat(product.Price).toFixed(2)}</span>
                    <span class="price-old">$${parseFloat(product.OldPrice).toFixed(2)}</span>
                  </div>

                  ${actionButtons}
                </div>
              </div>
            `;
            flashSaleContainer.innerHTML += productCard;
          });
        } else {
          flashSaleContainer.innerHTML = "<p class='flash-empty-msg'>Currently, there are no Flash Sale programs.</p>";
        }
      })
      .catch((err) => console.error("Flash Sale Load Error:", err));
  }

  // 3. HANDLE REGISTRATION FORM
  const registerForm = document.getElementById("registerForm");
  if (registerForm) {
    const alertBox = document.getElementById("alertBox");
    registerForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const usernameVal = document.getElementById("username").value.trim();
      const emailVal = document.getElementById("email").value.trim();
      const passwordVal = document.getElementById("password").value;
      const confirmPasswordVal = document.getElementById("confirm_password").value;
      const phoneVal = document.getElementById("phone").value.trim();
      const termsChecked = document.getElementById("agree_terms").checked;

      const userRegex = /^[a-zA-Z0-9_]{3,20}$/;
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const phoneRegex = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/;

      const showError = (msg) => {
        alertBox.style.display = "block";
        alertBox.className = "alert-box error";
        alertBox.innerHTML = msg;
      };

      if (!userRegex.test(usernameVal)) return showError("Invalid Username! 3-20 characters, no special symbols allowed.");
      if (!emailRegex.test(emailVal)) return showError("Invalid Email Address! Please check your format.");
      if (passwordVal.length < 8) return showError("Weak Password! Must be at least 8 characters long.");
      if (passwordVal !== confirmPasswordVal) return showError("Passwords do not match! Please try again.");
      if (!phoneRegex.test(phoneVal)) return showError("Invalid Phone Number! Please enter a valid Vietnamese phone number.");
      if (!termsChecked) return showError("You must agree to the Terms of Service to register.");

      const formData = new FormData(this);
      fetch("api/api_register.php", { method: "POST", body: formData })
        .then((response) => response.json())
        .then((data) => {
          alertBox.style.display = "block";
          alertBox.innerHTML = data.message;
          alertBox.className = "alert-box " + data.status;
          if (data.status === "success") {
            setTimeout(() => (window.location.href = "login.html"), 2000);
          }
        })
        .catch(() => {
          showError("Fatal Error: Could not connect to the server.");
        });
    });
  }

  // 4. HANDLE LOGIN FORM
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    const loginAlertBox = document.getElementById("alertBox");
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const formData = new FormData(this);
      fetch("api/api_login.php", { method: "POST", body: formData })
        .then((response) => response.json())
        .then((data) => {
          loginAlertBox.style.display = "block";
          loginAlertBox.innerHTML = data.message;
          loginAlertBox.className = "alert-box " + data.status;
          if (data.status === "success") setTimeout(() => (window.location.href = "index.html"), 1500);
        })
        .catch(() => {
          loginAlertBox.style.display = "block";
          loginAlertBox.className = "alert-box error";
          loginAlertBox.innerHTML = "System Failure: Could not connect to the server.";
        });
    });
  }

  // 5. CHECK AUTH STATUS FOR NAVBAR 
  const navActions = document.getElementById("navActions");
  if (navActions) {
    fetch("api/api_check_auth.php")
      .then((response) => {
        if (!response.ok) throw new Error("Failed to connect to API");
        return response.json();
      })
      .then((data) => {
        const cartCount = data.cart_count || 0;

        if (data.logged_in) {
          let adminMenuHTML = "";
          const userRole = data.role ? data.role.toLowerCase() : "";

          if (userRole === "admin" || userRole === "manager") {
            adminMenuHTML = `<a href="manager.html" target="_blank" style="color: #0984e3; border-bottom: 1px solid var(--border-color); padding-bottom: 12px; margin-bottom: 5px; font-weight: 700;">⚙️ Manager Dashboard</a>`;
          }

          navActions.innerHTML = `
            <a href="cart.html" class="cart-btn">🛒 Cart <span class="cart-badge" id="cartBadge">${cartCount}</span></a>
            <div class="user-profile" id="userProfileToggle">
              <img src="${data.avatar}" alt="Avatar" class="avatar">
              <span class="username">${data.username} ▾</span>
              
              <div class="profile-dropdown" id="profileDropdown">
                ${adminMenuHTML}
                <a href="profile.html">👤 Profile</a>
                <a href="#" id="logoutBtn" class="logout-btn" style="color: var(--primary-red); border-top: 1px solid var(--border-color); margin-top: 5px; padding-top: 12px;">🚪 Logout</a>
              </div>
            </div>
          `;

          const userProfileToggle = document.getElementById("userProfileToggle");
          const profileDropdown = document.getElementById("profileDropdown");
          const logoutBtn = document.getElementById("logoutBtn");

          userProfileToggle.addEventListener("click", function (e) {
            profileDropdown.classList.toggle("show");
            e.stopPropagation();
          });

          document.addEventListener("click", function (e) {
            if (profileDropdown.classList.contains("show") && !userProfileToggle.contains(e.target)) {
              profileDropdown.classList.remove("show");
            }
          });

          logoutBtn.addEventListener("click", function (e) {
            e.preventDefault();
            fetch("api/api_logout.php")
              .then((res) => res.json())
              .then((logoutData) => {
                if (logoutData.status === "success") window.location.href = "login.html";
              });
          });
        } else {
          navActions.innerHTML = `
            <a href="cart.html" class="cart-btn" style="margin-right: 15px;">🛒 Cart <span class="cart-badge" id="cartBadge">${cartCount}</span></a>
            <a href="login.html" class="btn-nav-auth btn-login-nav">LOGIN</a>
            <a href="register.html" class="btn-nav-auth btn-register-nav">REGISTER</a>
          `;
        }
      })
      .catch(() => {
        navActions.innerHTML = `
          <a href="login.html" class="btn-nav-auth btn-login-nav">LOGIN</a>
          <a href="register.html" class="btn-nav-auth btn-register-nav">REGISTER</a>
        `;
      });
  }

  // 6. HANDLE PROFILE PAGE
  const profileForm = document.getElementById("profileForm");
  if (profileForm) {
    const profileAlert = document.getElementById("profileAlert");

    fetch("api/api_get_profile.php")
      .then((response) => response.json())
      .then((data) => {
        if (data.status === "success") {
          const user = data.data;
          document.getElementById("prof_username").value = user.Username || "";
          document.getElementById("prof_email").value = user.Email || "";
          document.getElementById("prof_phone").value = user.Phone || "";
          document.getElementById("prof_address").value = user.Address || "";

          const sidebarUsername = document.getElementById("sidebarUsername");
          const sidebarRole = document.getElementById("sidebarRole");
          const sidebarAvatar = document.getElementById("sidebarAvatar");

          if (sidebarUsername) sidebarUsername.innerText = user.Username || "User";
          if (sidebarRole) sidebarRole.innerText = user.Role === "Shopper" ? "PREMIUM SHOPPER" : "ADMINISTRATOR";
          if (sidebarAvatar) sidebarAvatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.Username)}&background=e60023&color=fff`;

          const paymentSelect = document.getElementById("prof_payment_method");
          const savedCardDisplay = document.getElementById("saved_card_display");
          const maskedCardSpan = document.getElementById("prof_masked_card");
          const cardInputGroup = document.getElementById("card_input_group");

          if (user.PaymentMethod === "CARD" && user.MaskedCard) {
            paymentSelect.value = "add_card";
            cardInputGroup.style.display = "block";
            savedCardDisplay.style.display = "block";
            maskedCardSpan.innerText = user.MaskedCard;
          } else {
            paymentSelect.value = "set_cod";
            cardInputGroup.style.display = "none";
            savedCardDisplay.style.display = "none";
          }
        } else {
          window.location.href = "login.html";
        }
      });

    profileForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const newPwd = document.getElementById("new_password").value;
      const confirmNewPwd = document.getElementById("confirm_new_password").value;

      if (newPwd) {
        if (newPwd.length < 8) {
          profileAlert.style.display = "block";
          profileAlert.className = "alert-box error";
          profileAlert.innerHTML = "New password must be at least 8 characters long.";
          return;
        }
        if (newPwd !== confirmNewPwd) {
          profileAlert.style.display = "block";
          profileAlert.className = "alert-box error";
          profileAlert.innerHTML = "New passwords do not match! Please type carefully.";
          return;
        }
      }

      const formData = new FormData(this);
      fetch("api/api_update_profile.php", { method: "POST", body: formData })
        .then((response) => response.json())
        .then((data) => {
          profileAlert.style.display = "block";
          profileAlert.className = "alert-box " + data.status;
          profileAlert.innerHTML = data.message;
          if (data.status === "success") {
            document.getElementById("current_password").value = "";
            document.getElementById("new_password").value = "";
            document.getElementById("prof_card_number").value = "";
            setTimeout(() => window.location.reload(), 1500);
          }
        });
    });
  }

  // 7. HANDLE FORGOT PASSWORD FORM
  const forgotForm = document.getElementById("forgotPasswordForm") || document.getElementById("forgotForm");
  if (forgotForm) {
    const alertBox = document.getElementById("alertBox");
    forgotForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const submitBtn = forgotForm.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.innerText : "REQUEST RESET LINK";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerText = "SENDING EMAIL...";
      }

      const formData = new FormData(this);
      fetch("api/api_forgot_password.php", { method: "POST", body: formData })
        .then((res) => res.json())
        .then((data) => {
          if (alertBox) {
            alertBox.style.display = "block";
            alertBox.className = "alert-box " + data.status;
            alertBox.innerHTML = data.message;
          }
        })
        .catch(() => {
          if (alertBox) {
            alertBox.style.display = "block";
            alertBox.className = "alert-box error";
            alertBox.innerHTML = "System Error: Cannot connect to server.";
          }
        })
        .finally(() => {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerText = originalBtnText;
          }
        });
    });
  }

  // 8. HANDLE RESET PASSWORD FORM
  const resetForm = document.getElementById("resetPasswordForm") || document.getElementById("resetForm");
  if (resetForm) {
    const alertBox = document.getElementById("alertBox");
    const urlParams = new URLSearchParams(window.location.search);
    const tokenFromUrl = urlParams.get("token");

    const tokenInput = document.getElementById("reset_token") || resetForm.querySelector('input[name="token"]');
    if (tokenInput && tokenFromUrl) {
      tokenInput.value = tokenFromUrl;
    }

    resetForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const formData = new FormData(this);
      if (!formData.get("token") && tokenFromUrl) {
        formData.append("token", tokenFromUrl);
      }

      fetch("api/api_reset_password.php", { method: "POST", body: formData })
        .then((res) => res.json())
        .then((data) => {
          if (alertBox) {
            alertBox.style.display = "block";
            alertBox.className = "alert-box " + data.status;
            alertBox.innerHTML = data.message;
          }
          if (data.status === "success") {
            setTimeout(() => (window.location.href = "login.html"), 2000);
          }
        })
        .catch(() => {
          if (alertBox) {
            alertBox.style.display = "block";
            alertBox.className = "alert-box error";
            alertBox.innerHTML = "System Error: Cannot connect to server.";
          }
        });
    });
  }
});

// 9. HANDLE CART PAGE LOGIC
const cartListContainer = document.getElementById('dynamicCartList');
if (cartListContainer) {
    let isCartEmpty = true;
    let currentUserProfile = null;

    window.loadCart = function () {
        fetch('api/api_get_cart.php')
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') {
                    cartListContainer.innerHTML = '';

                    if (data.data.length === 0) {
                        isCartEmpty = true;
                        cartListContainer.innerHTML = `<div style="padding: 50px; text-align: center; color: #636e72;"><h3>Your cart is empty!</h3></div>`;
                        document.getElementById('summarySubtotal').innerText = '$0.00';
                        document.getElementById('summaryShipping').innerText = '$0.00';
                        document.getElementById('summaryTotal').innerText = '$0.00';
                        document.getElementById('cartItemCountLabel').innerText = '0 Items';
                        return;
                    }

                    isCartEmpty = false;
                    let totalItems = 0;
                    document.getElementById('summaryShipping').innerText = '$5.00';

                    data.data.forEach(item => {
                        totalItems += item.Quantity;
                        cartListContainer.innerHTML += `
                          <div class="cart-item">
                            <div class="item-img"><img src="${item.ImageURL}" style="max-width:100%; object-fit:contain;" /></div>
                            <div class="item-details">
                              <span style="font-size:12px; font-weight:bold; color:var(--primary-red);">${item.BrandLine || 'ASUS'}</span>
                              <h4 style="margin: 5px 0;">${item.Name}</h4>
                              <button onclick="updateCartItem('remove', ${item.ProductID})" style="background:none; border:none; color:#636e72; cursor:pointer;">🗑️ Remove</button>
                            </div>
                            <div class="item-quantity">
                              <button class="qty-btn minus" onclick="updateCartItem('update', ${item.ProductID}, ${item.Quantity - 1})">-</button>
                              <input type="number" value="${item.Quantity}" class="qty-input" readonly />
                              <button class="qty-btn plus" onclick="updateCartItem('update', ${item.ProductID}, ${item.Quantity + 1})">+</button>
                            </div>
                            <div class="item-price" style="font-weight:bold; font-size:18px;">$${parseFloat(item.TotalPrice).toFixed(2)}</div>
                          </div>`;
                    });

                    document.getElementById('cartItemCountLabel').innerText = totalItems + ' Items';
                    document.getElementById('summarySubtotal').innerText = '$' + parseFloat(data.subtotal).toFixed(2);
                    document.getElementById('summaryTotal').innerText = '$' + (parseFloat(data.subtotal) + 5.00).toFixed(2);
                }
            });
    };

    window.updateCartItem = function (action, productId, quantity = 1) {
        if (action === 'update' && quantity < 1) action = 'remove';
        const fd = new FormData();
        fd.append('action', action);
        fd.append('product_id', productId);
        fd.append('quantity', quantity);
        fetch('api/api_update_cart.php', { method: 'POST', body: fd }).then(() => loadCart());
    };

   document.getElementById('btnProceedCheckout').addEventListener('click', function () {
        if (isCartEmpty) return alert("Your cart is empty!");

        const method = document.getElementById("paymentMethodSelect").value;

        fetch("api/api_get_profile.php").then(res => res.json()).then(pData => {
            if (pData.status !== "success") {
                alert("Please log in before checkout.");
                window.location.href = "login.html";
                return;
            }

            currentUserProfile = pData.data;

            const needsAddress = (!currentUserProfile.Address || currentUserProfile.Address.trim() === "");
            
            if (method === "COD" || (method === "CARD" && currentUserProfile.PaymentMethod === "CARD" && currentUserProfile.MaskedCard)) {
                
                let confirmMessage = "You have selected cash on delivery (COD). Confirm to proceed with the order?";
                if (method === "CARD") {
                    confirmMessage = `You will pay using the linked card <strong>(${currentUserProfile.MaskedCard})</strong>. Confirm the order?`;
                }

                document.getElementById("confirmText").innerHTML = confirmMessage;
                
                const addrContainer = document.getElementById("dynamicAddressContainer");
                if (addrContainer) {
                    addrContainer.style.display = needsAddress ? "block" : "none";
                }
                
                document.getElementById("confirmModal").classList.add("show");
            
            } else if (method === "CARD") {
                const addrContainerCard = document.getElementById("dynamicAddressContainerCard");
                if (addrContainerCard) {
                    addrContainerCard.style.display = needsAddress ? "block" : "none";
                }
                document.getElementById("linkCardModal").classList.add("show");
            }
        }).catch(() => { alert("Error validating user."); });
    });

    window.closeModals = function () {
        document.querySelectorAll('.checkout-modal').forEach(m => m.classList.remove('show'));
    };

    window.submitOrder = function () {
        processPaymentAPI("");
    };

    window.submitOrderWithCard = function () {
        const newCard = document.getElementById("newCardInput").value.trim();
        if (newCard.length < 16) return alert("Please enter a valid card number!");
        processPaymentAPI(newCard);
    };

   window.processPaymentAPI = function (newCardData) {
        const method = document.getElementById("paymentMethodSelect").value;
        const fd = new FormData();
        fd.append("payment_method", method);
        if (newCardData !== "") fd.append("new_card", newCardData);

        const isCardModal = document.getElementById("linkCardModal").classList.contains("show");
        const addrContainer = isCardModal ? document.getElementById("dynamicAddressContainerCard") : document.getElementById("dynamicAddressContainer");
        const addressInput = isCardModal ? document.getElementById("checkoutShippingAddressCard") : document.getElementById("checkoutShippingAddress");

        if (addrContainer && addrContainer.style.display !== "none") {
            const addrVal = addressInput.value.trim();
            if (addrVal === "") {
                alert("Please enter your shipping address before proceeding!");
                addressInput.focus();
                return;
            }
            fd.append("shipping_address", addrVal); 
        }

        fetch("api/api_checkout.php", { method: "POST", body: fd })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    closeModals();
                    document.getElementById("inv_id").innerText = data.order_id;
                    const today = new Date();
                    document.getElementById("inv_date").innerText = today.toISOString().split('T')[0];
                    document.getElementById("inv_method").innerText = method;
                    document.getElementById("inv_total").innerText = document.getElementById("summaryTotal").innerText;
                    
                    document.getElementById("invoiceModal").classList.add("show");
                    document.querySelectorAll(".cart-badge").forEach(b => b.innerText = "0");
                } else {
                    alert("Payment error: " + data.message);
                }
            }).catch(err => { alert("The system encountered an error during payment processing."); });
    };

    loadCart();
}

// 10. HANDLE MANAGER DASHBOARD LOGIC
const managerPage = document.querySelector(".manager-page");

if (managerPage) {
    let globalProductsList = [];
    let globalBanners = [];
    let globalOrdersList = [];

    // ACCESS CONTROL (GATEKEEPER)
    fetch("api/api_check_auth.php")
        .then((res) => res.json())
        .then((data) => {
            if (!data.logged_in) {
                window.location.replace("login.html");
                return;
            }
            const userRole = data.role.toLowerCase();
            if (userRole !== "admin" && userRole !== "manager") {
                window.location.replace("index.html");
                return;
            }
            document.body.style.display = "flex";
            loadManagerProducts();
            loadManagerOrders();
        })
        .catch(() => window.location.replace("login.html"));

    // BASIC TAB SWITCHING
    const navItems = document.querySelectorAll("#managerNav li[data-target]");
    const tabs = document.querySelectorAll(".manager-tab");
    navItems.forEach((item) => {
        item.addEventListener("click", function () {
            navItems.forEach((nav) => nav.classList.remove("active"));
            this.classList.add("active");
            tabs.forEach((tab) => tab.classList.remove("active"));
            document.getElementById(this.getAttribute("data-target")).classList.add("active");
        });
    });

    // PRODUCT MODAL
    if (typeof CKEDITOR !== 'undefined') {
        CKEDITOR.replace("prod_description", {
            width: '100%',
            height: 300,
            resize_enabled: false,
            removePlugins: 'resize'
        });
    }

    const modal = document.getElementById("productModal");
    const openAddModalBtn = document.getElementById("openAddModalBtn");
    
    if (openAddModalBtn && modal) {
        openAddModalBtn.addEventListener("click", () => {
            const form = document.getElementById("managerProductForm");
            if (form) form.reset();
            
            const hiddenId = document.getElementById("hidden_product_id");
            if (hiddenId) hiddenId.value = "";
            
            if (typeof CKEDITOR !== 'undefined' && CKEDITOR.instances && CKEDITOR.instances.prod_description) {
                CKEDITOR.instances.prod_description.setData("");
            }
            
            document.getElementById("modalTitle").innerText = "Add New Product";
            document.getElementById("submitProductBtn").innerText = "ADD PRODUCT";
            modal.classList.add("show");
        });
    }

    const closeModalBtn = document.getElementById("closeModalBtn");
    if (closeModalBtn) {
        closeModalBtn.addEventListener("click", () => modal.classList.remove("show"));
    }
    
    if (modal) {
        modal.addEventListener("click", (e) => { 
            if (e.target === modal) modal.classList.remove("show"); 
        });
    }
    
    if (modal) {
        modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("show"); });
    }

    document.getElementById("closeModalBtn").addEventListener("click", () => modal.classList.remove("show"));
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("show"); });

    // LOAD PRODUCT DATA & SEARCH API
    window.loadManagerProducts = function () {
        fetch("api/api_get_products.php")
            .then((res) => res.json())
            .then((data) => {
                if (data.status === "success") {
                    globalProductsList = data.data;
                    renderTable(globalProductsList);
                }
            });
    };

    function renderTable(productsArray) {
        const tbody = document.getElementById("productTableBody");
        tbody.innerHTML = "";
        if (productsArray.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 30px; color: #636e72;">No products found!</td></tr>`;
            return;
        }
        productsArray.forEach((product) => {
            let stockStatus = product.StockQuantity > 0 ? `<strong>${product.StockQuantity}</strong> units` : `<strong style="color:red;">Out of Stock</strong>`;
            tbody.innerHTML += `
              <tr>
                <td><img src="${product.ImageURL}" class="product-thumb" alt="Product"></td>
                <td><strong>${product.Name}</strong></td>
                <td>${product.BrandLine || "N/A"}</td>
                <td>$${parseFloat(product.Price).toFixed(2)}</td>
                <td>${stockStatus}</td>
                <td>
                  <button class="btn-action btn-edit" onclick="openEditModal(${product.ProductID})">Edit</button>
                  <button class="btn-action btn-delete" onclick="deleteProduct(${product.ProductID})">Delete</button>
                </td>
              </tr>`;
        });
    }

    const searchInput = document.getElementById("searchProduct");
    const filterSelect = document.getElementById("filterBrand");
    function filterProducts() {
        const searchText = searchInput.value.toLowerCase();
        const brandValue = filterSelect.value;
        const filteredData = globalProductsList.filter((product) => {
            return product.Name.toLowerCase().includes(searchText) && (brandValue === "ALL" || product.BrandLine === brandValue);
        });
        renderTable(filteredData);
    }
    searchInput.addEventListener("input", filterProducts);
    filterSelect.addEventListener("change", filterProducts);

    // SAVE PRODUCT HANDLING
    document.getElementById("managerProductForm").addEventListener("submit", function (e) {
        e.preventDefault();
        if (typeof CKEDITOR !== 'undefined') {
            document.getElementById("prod_description").value = CKEDITOR.instances.prod_description.getData();
        }
        const submitBtn = document.getElementById("submitProductBtn");
        const originalText = submitBtn.innerText;
        submitBtn.innerText = "SAVING...";

        const formData = new FormData(this);
        const apiURL = formData.get("product_id") ? "api/api_update_product.php" : "api/api_add_product.php";

        fetch(apiURL, { method: "POST", body: formData })
            .then((res) => res.json())
            .then((data) => {
                alert(data.message);
                if (data.status === "success") {
                    modal.classList.remove("show");
                    searchInput.value = ""; filterSelect.value = "ALL";
                    loadManagerProducts();
                }
            })
            .finally(() => submitBtn.innerText = originalText);
    });

    // CUSTOMER ORDERS MANAGEMENT
    window.loadManagerOrders = function () {
        fetch("api/api_get_all_orders.php")
            .then((res) => res.json())
            .then((data) => {
                if (data.status === "success") {
                    globalOrdersList = data.data;
                    const tbody = document.getElementById("orderTableBody");
                    tbody.innerHTML = "";

                    if (globalOrdersList.length === 0) {
                        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 30px; color: #636e72;">No orders yet!</td></tr>`;
                        return;
                    }

                    globalOrdersList.forEach((order) => {
                        let statusBadge = `<span class="order-badge pending">Pending</span>`;
                        if (order.Status === "Confirmed") {
                            statusBadge = `<span class="order-badge confirmed">Confirmed</span>`;
                        } else if (order.Status === "Cancelled") {
                            statusBadge = `<span class="order-badge cancelled">Cancelled</span>`;
                        }

                        let actionButton = "";
                        if (order.Status === "Pending") {
                            actionButton = `
                              <button class="btn-order-confirm" onclick="confirmOrder(${order.OrderID})">Confirm Order</button>
                              <button class="btn-order-cancel" onclick="openCancelOrderModal(${order.OrderID})">Cancel Order</button>
                              <button class="btn-order-view" onclick="viewOrderDetails(${order.OrderID})">View Details</button>
                            `;
                        } else if (order.Status === "Confirmed") {
                            actionButton = `
                              <button class="btn-order-cancel" onclick="openCancelOrderModal(${order.OrderID})">Cancel Order</button>
                              <button class="btn-order-view" onclick="viewOrderDetails(${order.OrderID})">View Details</button>
                            `;
                        } else {
                            actionButton = `
                              <button class="btn-order-view" onclick="viewOrderDetails(${order.OrderID})">View Details</button>
                            `;
                        }

                        tbody.innerHTML += `
                            <tr>
                              <td><strong>#ORD-${String(order.OrderID).padStart(4, "0")}</strong></td>
                              <td>${order.Username}<br><small style="color:var(--text-muted)">${order.Phone}</small></td>
                              <td>${order.OrderDate}</td>
                              <td><strong>$${parseFloat(order.TotalAmount).toFixed(2)}</strong></td>
                              <td>${statusBadge}</td>
                              <td>${actionButton}</td>
                            </tr>
                          `;
                    });
                }
            });
    };

    const orderModal = document.getElementById("orderDetailModal");
    document.getElementById("closeOrderModalBtn").addEventListener("click", () => orderModal.classList.remove("show"));
    orderModal.addEventListener("click", (e) => { if (e.target === orderModal) orderModal.classList.remove("show"); });

    // CANCEL ORDER MODAL EVENT
    const cancelModal = document.getElementById("cancelOrderModal");
    const otherReasonBox = document.getElementById("otherReasonBox");
    const otherReasonInput = document.getElementById("other_reason_input");
    const reasonRadios = document.querySelectorAll('input[name="cancel_reason_option"]');

    reasonRadios.forEach((radio) => {
        radio.addEventListener("change", function () {
            if (this.value === "OTHER") {
                otherReasonBox.classList.add("show");
                otherReasonInput.focus();
            } else {
                otherReasonBox.classList.remove("show");
            }
        });
    });

    document.getElementById("closeCancelModalBtn").addEventListener("click", () => cancelModal.classList.remove("show"));
    cancelModal.addEventListener("click", (e) => { if (e.target === cancelModal) cancelModal.classList.remove("show"); });

    document.getElementById("cancelOrderForm").addEventListener("submit", function (e) {
        e.preventDefault();
        const orderId = document.getElementById("cancel_order_id").value;
        const selectedRadio = document.querySelector('input[name="cancel_reason_option"]:checked');
        let finalReason = selectedRadio ? selectedRadio.value : "";

        if (finalReason === "OTHER") {
            finalReason = otherReasonInput.value.trim();
            if (!finalReason) {
                alert("Please enter a specific cancellation reason in the empty box!");
                otherReasonInput.focus();
                return;
            }
        }

        const fd = new FormData();
        fd.append("order_id", orderId);
        fd.append("status", "Cancelled");
        fd.append("cancel_reason", finalReason);

        const submitBtn = document.getElementById("submitCancelOrderBtn");
        const originalText = submitBtn.innerText;
        submitBtn.innerText = "PROCESSING...";

        fetch("api/api_update_order_status.php", { method: "POST", body: fd })
            .then((res) => res.json())
            .then((data) => {
                alert(data.message);
                if (data.status === "success") {
                    cancelModal.classList.remove("show");
                    window.loadManagerOrders();
                }
            })
            .finally(() => (submitBtn.innerText = originalText));
    });

    // BANNER MANAGEMENT
    function loadBannerSettings() {
        fetch("api/api_get_banner.php")
            .then((res) => res.json())
            .then((data) => {
                if (data.status === "success" && data.data) {
                    globalBanners = data.data;
                    window.fillBannerForm();
                }
            });
    }

    window.fillBannerForm = function () {
        const selectedId = document.getElementById("select_banner_id").value;
        const banner = globalBanners.find((b) => b.BannerID == selectedId);
        if (banner) {
            document.getElementById("ban_badge").value = banner.BadgeText || "";
            document.getElementById("ban_headline").value = banner.Headline || "";
            document.getElementById("ban_subtext").value = banner.Subtext || "";
            document.getElementById("ban_btn_text").value = banner.BtnText || "";
            document.getElementById("ban_btn_link").value = banner.BtnLink || "";
        }
    };

    document.getElementById("select_banner_id").addEventListener("change", window.fillBannerForm);

    document.getElementById("managerBannerForm").addEventListener("submit", function (e) {
        e.preventDefault();
        const btn = document.getElementById("submitBannerBtn");
        const originalText = btn.innerText;
        btn.innerText = "PUBLISHING...";

        fetch("api/api_update_banner.php", { method: "POST", body: new FormData(this) })
            .then((res) => res.json())
            .then((data) => {
                alert(data.message);
                if (data.status === "success") {
                    document.getElementById("ban_image_url").value = "";
                    loadBannerSettings();
                }
            }).finally(() => (btn.innerText = originalText));
    });

    loadBannerSettings();

    // ONCLICK EVENT HANDLERS ATTACHED TO WINDOW
    window.openEditModal = function (id) {
        const product = globalProductsList.find((p) => p.ProductID == id);
        if (!product) return;

        document.getElementById("hidden_product_id").value = product.ProductID;
        document.getElementById("prod_name").value = product.Name;
        document.getElementById("prod_brand").value = product.BrandLine;
        document.getElementById("prod_latency").value = product.WirelessLatency || "";
        document.getElementById("prod_audio").value = product.SurroundSound || "";
        document.getElementById("prod_mic").value = product.NoiseCanceling || "";
        document.getElementById("prod_stock").value = product.StockQuantity;
        document.getElementById("prod_price").value = product.Price;
        document.getElementById("prod_old_price").value = product.OldPrice || "";
        document.getElementById("prod_image_url").value = "";
        
        if (typeof CKEDITOR !== 'undefined') {
            CKEDITOR.instances.prod_description.setData(product.Description || "");
        }

        document.getElementById("modalTitle").innerText = "Edit Product";
        document.getElementById("submitProductBtn").innerText = "UPDATE INFO";
        document.getElementById("productModal").classList.add("show");
    };

    window.deleteProduct = function (id) {
        if (confirm("This action cannot be undone. Are you sure you want to delete this product?")) {
            const formData = new FormData();
            formData.append("product_id", id);
            fetch("api/api_delete_product.php", { method: "POST", body: formData })
                .then((res) => res.json())
                .then((data) => {
                    alert(data.message);
                    if (data.status === "success") window.loadManagerProducts();
                });
        }
    };

    window.confirmOrder = function (orderId) {
        if (confirm("Are you sure you want to confirm this order?")) {
            const fd = new FormData();
            fd.append("order_id", orderId);
            fd.append("status", "Confirmed");

            fetch("api/api_update_order_status.php", { method: "POST", body: fd })
                .then(res => res.json())
                .then(data => {
                    alert(data.message);
                    if (data.status === "success") window.loadManagerOrders();
                });
        }
    };

    window.openCancelOrderModal = function (orderId) {
        document.getElementById("cancelOrderForm").reset();
        document.getElementById("cancel_order_id").value = orderId;
        document.getElementById("cancelModalOrderCode").innerText = `#ORD-${String(orderId).padStart(4, "0")}`;
        document.getElementById("otherReasonBox").classList.remove("show");
        document.getElementById("other_reason_input").value = "";
        document.getElementById("cancelOrderModal").classList.add("show");
    };

    window.viewOrderDetails = function (orderId) {
        const order = globalOrdersList.find(o => o.OrderID == orderId);
        if (!order) return;

        let customerAddr = "Address not updated";
        if (order.Address) {
            customerAddr = order.Address;
        } else if (order.ShippingAddress) {
            customerAddr = order.ShippingAddress;
        } else if (order.UserAddress) {
            customerAddr = order.UserAddress;
        }

        document.getElementById("modalOrderId").innerText = `#ORD-${String(order.OrderID).padStart(4, '0')}`;
        document.getElementById("modalCustomerName").innerText = order.Username;
        document.getElementById("modalCustomerPhone").innerText = order.Phone;
        document.getElementById("modalCustomerAddress").innerText = customerAddr;
        document.getElementById("modalOrderTotal").innerText = `$${parseFloat(order.TotalAmount).toFixed(2)}`;

        const cancelReasonBox = document.getElementById("modalCancelReasonBox");
        const cancelReasonText = document.getElementById("modalCancelReasonText");
        if (order.Status === "Cancelled" && order.CancelReason) {
            cancelReasonBox.style.display = "block";
            cancelReasonText.innerText = order.CancelReason;
        } else {
            cancelReasonBox.style.display = "none";
            cancelReasonText.innerText = "";
        }

        const tbody = document.getElementById("orderDetailTableBody");
        tbody.innerHTML = "";
        order.Items.forEach(item => {
            tbody.innerHTML += `
            <tr>
              <td>
                <div style="display:flex; align-items:center; gap:10px;">
                  <img src="${item.ImageURL}" style="width:40px; height:40px; object-fit:contain;">
                  <span>${item.Name}</span>
                </div>
              </td>
              <td>$${parseFloat(item.UnitPrice).toFixed(2)}</td>
              <td>${item.Quantity}</td>
              <td><strong>$${(item.Quantity * item.UnitPrice).toFixed(2)}</strong></td>
            </tr>
          `;
        });
        document.getElementById("orderDetailModal").classList.add("show");
    };
}

// 11. HANDLE ALL PRODUCTS PAGE LOGIC
const storeProductsGrid = document.getElementById('storeProductsGrid');

if (storeProductsGrid) {
    let currentPage = 1;
    let compareList = [];

    function getCheckedValues(inputName) {
        const checkboxes = document.querySelectorAll('input[name="' + inputName + '"]:checked');
        let values = [];
        checkboxes.forEach((cb) => { values.push(cb.value); });
        return values.join(',');
    }

    window.loadStoreProducts = function (page) {
        currentPage = page ? page : 1;
        const brands = getCheckedValues('f_brand');
        const latencies = getCheckedValues('f_latency');
        const audios = getCheckedValues('f_audio');
        const mics = getCheckedValues('f_mic');
        const sort = document.getElementById('sortDropdown').value;

        const apiUrl = `api/api_get_store_products.php?page=${currentPage}&sort=${sort}&brands=${encodeURIComponent(brands)}&latencies=${encodeURIComponent(latencies)}&audio=${encodeURIComponent(audios)}&mics=${encodeURIComponent(mics)}`;

        fetch(apiUrl)
            .then(res => res.json())
            .then(data => {
                const pagi = document.getElementById('dynamicPagination');

                if (data.status === 'success') {
                    storeProductsGrid.innerHTML = '';
                    pagi.innerHTML = '';

                    document.getElementById('resultCountText').innerText = `Showing Results (${data.pagination.total_items})`;

                    if (data.data.length === 0) {
                        storeProductsGrid.innerHTML = `<div class="grid-status-msg">No devices found matching your selection!</div>`;
                        return;
                    }

                    data.data.forEach(p => {
                        let priceHtml = `<span class="price">$${parseFloat(p.Price).toFixed(2)}</span>`;
                        if (p.OldPrice) {
                            if (parseFloat(p.OldPrice) > parseFloat(p.Price)) {
                                priceHtml = `<span class="old-price">$${parseFloat(p.OldPrice).toFixed(2)}</span> <span class="price">$${parseFloat(p.Price).toFixed(2)}</span>`;
                            }
                        }

                        let ratingHtml = `<div class="rating-stars-box"></div>`;
                        const reviewCount = p.ReviewCount ? parseInt(p.ReviewCount) : 0;
                        if (reviewCount > 0) {
                            const avgRating = p.AvgRating ? parseFloat(p.AvgRating) : 0;
                            const roundedStars = Math.round(avgRating);
                            let starsStr = '';
                            for (let i = 1; i <= 5; i++) {
                                starsStr += (i <= roundedStars) ? '★' : '☆';
                            }
                            ratingHtml = `
                    <div class="rating-stars-box">
                      <span>${starsStr}</span>
                      <span class="rating-text">(${avgRating.toFixed(1)} ★ / ${reviewCount} reviews)</span>
                    </div>
                  `;
                        }

                        let addCartBtn = `
                  <div class="card-action-btns">
                    <button class="btn-cart-secondary" onclick="addToCartFast(${p.ProductID})">ADD TO CART</button>
                    <button class="btn-gaming btn-buy-now-primary" onclick="buyNowFast(${p.ProductID})">BUY NOW</button>
                  </div>
                `;
                        if (parseInt(p.StockQuantity) <= 0) {
                            addCartBtn = `<button class="btn-gaming btn-out-of-stock" disabled>OUT OF STOCK</button>`;
                        }

                        let isChecked = compareList.includes(String(p.ProductID)) ? 'checked' : '';
                        let brandName = p.BrandLine ? p.BrandLine : 'ASUS';

                        storeProductsGrid.innerHTML += `
                  <div class="product-card">
                    <a href="product-detail.html?id=${p.ProductID}"><img src="${p.ImageURL}" alt="${p.Name}"></a>
                    <div class="product-info">
                      <span class="brand">${brandName}</span>
                      <a href="product-detail.html?id=${p.ProductID}" class="product-title-link">
                          <h4>${p.Name}</h4>
                      </a>
                      ${ratingHtml}
                      <div class="price-row">${priceHtml}</div>
                      ${addCartBtn}
                      <label class="compare-label">
                        <input type="checkbox" value="${p.ProductID}" onchange="toggleCompare(this)" ${isChecked}> Add to Compare
                      </label>
                    </div>
                  </div>
                `;
                    });

                    const totalPages = data.pagination.total_pages;
                    if (totalPages > 1) {
                        let prevClass = currentPage === 1 ? 'disabled' : '';
                        let prevClick = currentPage > 1 ? `onclick="loadStoreProducts(${currentPage - 1})"` : '';
                        pagi.innerHTML += `<button class="page-btn ${prevClass}" ${prevClick}>◄ Prev</button>`;

                        for (let i = 1; i <= totalPages; i++) {
                            let activeClass = i === currentPage ? 'active' : '';
                            pagi.innerHTML += `<button class="page-btn ${activeClass}" onclick="loadStoreProducts(${i})">${i}</button>`;
                        }

                        let nextClass = currentPage === totalPages ? 'disabled' : '';
                        let nextClick = currentPage < totalPages ? `onclick="loadStoreProducts(${currentPage + 1})"` : '';
                        pagi.innerHTML += `<button class="page-btn ${nextClass}" ${nextClick}>Next ►</button>`;
                    }
                } else {
                    storeProductsGrid.innerHTML = `<div class="grid-status-msg error">${data.message}</div>`;
                }
            });
    };

    window.toggleCompare = function (checkbox) {
        const id = checkbox.value;
        if (checkbox.checked) {
            if (compareList.length >= 4) {
                alert("You can only compare a maximum of 4 products at once!");
                checkbox.checked = false;
                return;
            }
            compareList.push(id);
        } else {
            compareList = compareList.filter(item => item !== id);
        }
        document.getElementById('btnCompare').innerText = `⚖️ COMPARE SELECTED (${compareList.length})`;
    };

    window.openCompareModal = function () {
        if (compareList.length < 2) {
            alert("Please select at least 2 products to proceed with the comparison!");
            return;
        }

        fetch('api/api_get_compare.php?ids=' + compareList.join(','))
            .then(res => res.json())
            .then(data => {
                if (data.status === 'success') {
                    renderCompareTable(data.data);
                    document.getElementById('compareModal').classList.add('show');
                } else {
                    alert(data.message);
                }
            });
    };

    window.closeCompareModal = function () {
        document.getElementById('compareModal').classList.remove('show');
    };

    function renderCompareTable(products) {
        const table = document.getElementById('compareTable');

        let html = `<tr><th>Product</th>`;
        products.forEach(p => {
            html += `
                <td>
                  <img src="${p.ImageURL}" alt=""><br>
                  <div class="prod-name">${p.Name}</div>
                  <div class="prod-price">$${parseFloat(p.Price).toFixed(2)}</div>
                </td>`;
        });
        html += `</tr><tr><th>Brand Line</th>`;
        products.forEach(p => html += `<td><strong>${p.BrandLine}</strong></td>`);

        html += `</tr><tr><th>Wireless Latency</th>`;
        products.forEach(p => html += `<td>${p.WirelessLatency}</td>`);

        html += `</tr><tr><th>Audio Tech</th>`;
        products.forEach(p => html += `<td>${p.SurroundSound}</td>`);

        html += `</tr><tr><th>Microphone</th>`;
        products.forEach(p => html += `<td>${p.NoiseCanceling}</td>`);

        html += `</tr><tr><th>Action</th>`;
        products.forEach(p => {
            html += `<td><button class="btn-gaming compare-buy-btn" onclick="buyNowFast(${p.ProductID})">BUY NOW</button></td>`;
        });
        html += `</tr>`;

        table.innerHTML = html;
    }
    loadStoreProducts(1);
    document.getElementById('btnApplyFilters').addEventListener('click', () => loadStoreProducts(1));
    document.getElementById('sortDropdown').addEventListener('change', () => loadStoreProducts(1));
}

// 12. HANDLE PROFILE PAGE LOGIC
const profileContainer = document.querySelector('.profile-container');

if (profileContainer) {
    fetch("api/api_get_profile.php")
        .then(res => res.json())
        .then(data => {
            if (data.status === "success") {
                const user = data.data;
                document.getElementById("prof_username").value = user.Username || "";
                document.getElementById("prof_email").value = user.Email || "";
                document.getElementById("prof_phone").value = user.Phone || "";
                document.getElementById("prof_address").value = user.Address || "";

                document.getElementById("sidebarUsername").innerText = user.Username || "User";
                document.getElementById("sidebarRole").innerText = user.Role === "Shopper" ? "PREMIUM SHOPPER" : "ADMINISTRATOR";

                let defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.Username)}&background=e60023&color=fff`;
                document.getElementById("sidebarAvatar").src = user.Avatar ? user.Avatar : defaultAvatar;

                const paymentSelect = document.getElementById("prof_payment_method");
                const cardGroup = document.getElementById("card_input_group");
                const savedCardDisplay = document.getElementById("saved_card_display");

                if (user.PaymentMethod === "CARD" && user.MaskedCard) {
                    paymentSelect.value = "add_card";
                    cardGroup.style.display = "block";
                    savedCardDisplay.style.display = "block";
                    document.getElementById("prof_masked_card").innerText = "**** " + user.MaskedCard;
                }
            } else {
                window.location.href = "login.html";
            }
        });

    fetch("api/api_get_order_history.php")
        .then(res => res.json())
        .then(data => {
            const container = document.getElementById("orderHistoryContainer");
            if (data.status === "success") {
                if (data.data.length === 0) {
                    container.innerHTML = `
                    <div class="profile-card" style="text-align: center; padding: 50px 20px">
                      <div style="font-size: 40px; margin-bottom: 15px">📦</div>
                      <h3 class="card-title" style="border: none; padding: 0">No Orders Yet</h3>
                      <p style="color: var(--text-muted); margin-bottom: 20px">You don't have any orders yet.</p>
                      <a href="products.html" class="btn-gaming" style="display: inline-block; text-decoration: none">START SHOPPING</a>
                    </div>`;
                } else {
                    container.innerHTML = "";
                    data.data.forEach(order => {
                        let statusHtml = `<span class="order-badge pending">⌛ ${order.Status}</span>`;
                        if (order.Status === "Confirmed") {
                            statusHtml = `<span class="order-badge confirmed">✓ Confirmed</span>`;
                        } else if (order.Status === "Cancelled") {
                            statusHtml = `<span class="order-badge cancelled">✖ Cancelled</span>`;
                        }

                        let cancelReasonHtml = "";
                        if (order.Status === "Cancelled" && order.CancelReason) {
                            cancelReasonHtml = `<div class="order-cancel-reason"><strong>Reason:</strong> ${order.CancelReason}</div>`;
                        }

                        let itemsHtml = "";
                        order.Items.forEach(item => {
                            let reviewActionHtml = "";
                            
                            if (parseInt(item.IsReviewed) === 0) {
                                reviewActionHtml = `<a href="product-detail.html?id=${item.ProductID}#reviewSection" class="btn-gaming" style="padding: 6px 12px; font-size: 12px; min-width: auto; text-decoration: none; display: inline-block; text-align: center; border-radius: 4px;">★ Write Review</a>`;
                            } else if (parseInt(item.IsReviewed) === 1 && order.Status === "Confirmed") {
                                reviewActionHtml = `<span style="color: #00b894; font-weight: 700; font-size: 13px; background: #e8f8f5; padding: 4px 8px; border-radius: 4px;">✓ Reviewed</span>`;
                            }

                            itemsHtml += `
                            <div class="order-item-row" style="display: flex; align-items: center; gap: 15px; margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                                <img src="${item.ImageURL}" alt="product" style="width: 60px; height: 60px; object-fit: contain; border-radius: 4px; border: 1px solid #eee;">
                                <div style="flex:1">
                                    <div style="font-weight:bold; color:var(--text-main); font-size: 15px; margin-bottom: 4px;">${item.Name}</div>
                                    <div style="font-size:13px; color:#636e72; font-weight: 500;">Qty: ${item.Quantity} x $${parseFloat(item.UnitPrice).toFixed(2)}</div>
                                </div>
                                <div style="display:flex; flex-direction: column; align-items: flex-end; gap:8px;">
                                    <div style="font-weight:bold; font-size: 16px; color: var(--text-main);">$${(item.Quantity * item.UnitPrice).toFixed(2)}</div>
                                    ${reviewActionHtml}
                                </div>
                            </div>
                            `;
                        });

                        container.innerHTML += `
                      <div class="order-card" style="background: #fff; border: 1px solid #eee; border-radius: 8px; margin-bottom: 20px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.03);">
                        <div class="order-header" style="background: #f9f9f9; padding: 15px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #eee;">
                          <h4 style="margin: 0; font-size: 16px;">Order <span style="color:var(--primary-red)">#ORD-${String(order.OrderID).padStart(4, '0')}</span></h4>
                          ${statusHtml}
                        </div>
                        <div class="order-body" style="padding: 20px;">
                          ${itemsHtml}
                          <div class="order-summary" style="display: flex; justify-content: space-between; margin-top: 20px; padding-top: 15px; border-top: 1px dashed #ccc;">
                            <div>
                              <div style="color: #636e72; font-size: 14px; margin-bottom: 5px;"><strong>Date:</strong> ${order.OrderDate}</div>
                              <div style="color: #636e72; font-size: 14px;"><strong>Payment:</strong> ${order.PaymentMethod}</div>
                              ${cancelReasonHtml}
                            </div>
                            <div style="text-align:right">
                              <div style="font-size:14px; color: #636e72; margin-bottom: 5px;">Total Paid</div>
                              <div style="font-size:22px; font-weight:bold; color:var(--primary-red)">$${parseFloat(order.TotalAmount).toFixed(2)}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    `;
                    });
                }
            }
        });

    document.getElementById('avatarUploadInput').addEventListener('change', function () {
        if (this.files[0]) {
            const fd = new FormData();
            fd.append('action', 'avatar');
            fd.append('avatar_file', this.files[0]);
            fetch('api/api_update_profile.php', { method: 'POST', body: fd })
                .then(r => r.json())
                .then(data => {
                    alert(data.message);
                    if (data.status === 'success') {
                        document.getElementById('sidebarAvatar').src = data.avatar_url;
                        const navAvatar = document.querySelector('.user-profile .avatar');
                        if (navAvatar) navAvatar.src = data.avatar_url;
                    }
                });
        }
    });

    document.getElementById("formAccount").addEventListener("submit", function (e) {
        e.preventDefault();
        const fd = new FormData(this);
        fd.append('action', 'account');
        fetch('api/api_update_profile.php', { method: 'POST', body: fd })
            .then(r => r.json())
            .then(data => {
                alert(data.message);
                if (data.status === 'success') {
                    document.getElementById("sidebarUsername").innerText = document.getElementById("prof_username").value;
                }
            });
    });

    document.getElementById("formSecurity").addEventListener("submit", function (e) {
        e.preventDefault();
        const p1 = document.getElementById("new_password").value;
        const p2 = document.getElementById("confirm_new_password").value;
        if (p1.length < 8) return alert("New password must be at least 8 characters long!");
        if (p1 !== p2) return alert("New passwords do not match!");

        const fd = new FormData(this);
        fd.append('action', 'password');
        fetch('api/api_update_profile.php', { method: 'POST', body: fd })
            .then(r => r.json())
            .then(data => {
                alert(data.message);
                if (data.status === 'success') this.reset();
            });
    });

    const paymentSelect = document.getElementById("prof_payment_method");
    const cardInputGroup = document.getElementById("card_input_group");
    paymentSelect.addEventListener("change", function () {
        cardInputGroup.style.display = this.value === "add_card" ? "block" : "none";
    });

    document.getElementById("formPayment").addEventListener("submit", function (e) {
        e.preventDefault();
        const fd = new FormData(this);
        fd.append('action', 'payment');
        fetch('api/api_update_profile.php', { method: 'POST', body: fd })
            .then(r => r.json())
            .then(data => {
                alert(data.message);
                if (data.status === "success" && paymentSelect.value === "add_card") {
                    const cardNum = document.getElementById("prof_card_number").value;
                    if (cardNum) {
                        document.getElementById("prof_masked_card").innerText = "**** " + cardNum.slice(-4);
                        document.getElementById("saved_card_display").style.display = "block";
                    }
                }
            });
    });

    const navItems = document.querySelectorAll("#profileNavItems li[data-target]");
    const tabs = document.querySelectorAll(".profile-tab");
    navItems.forEach(item => {
        item.addEventListener("click", function () {
            navItems.forEach(nav => nav.classList.remove("active"));
            this.classList.add("active");
            tabs.forEach(tab => tab.classList.remove("active"));
            document.getElementById(this.getAttribute("data-target")).classList.add("active");
        });
    });

    document.getElementById("sidebarLogoutBtn").addEventListener("click", function () {
        fetch("api/api_logout.php").then(() => window.location.href = "login.html");
    });
}

// 13. HANDLE TERMS OF SERVICE MODAL (REGISTER PAGE)
const termsModal = document.getElementById("termsModal");
if (termsModal) {
    const openTermsLink = document.getElementById("openTermsLink");
    const closeTermsBtn = document.getElementById("closeTermsBtn");
    const acceptTermsBtn = document.getElementById("acceptTermsBtn");
    const agreeCheckbox = document.getElementById("agree_terms");

    if (openTermsLink) {
        openTermsLink.addEventListener("click", function (e) {
            e.preventDefault();
            termsModal.classList.add("show");
        });
    }

    if (closeTermsBtn) {
        closeTermsBtn.addEventListener("click", function () {
            termsModal.classList.remove("show");
        });
    }

    if (acceptTermsBtn) {
        acceptTermsBtn.addEventListener("click", function () {
            if (agreeCheckbox) {
                agreeCheckbox.checked = true;
            }
            termsModal.classList.remove("show");
        });
    }

    window.addEventListener("click", function (e) {
        if (e.target === termsModal) {
            termsModal.classList.remove("show");
        }
    });
}

// 14. HANDLE RESET PASSWORD FORM LOGIC
const resetPasswordForm = document.getElementById("resetPasswordForm");

if (resetPasswordForm) {
    document.addEventListener("DOMContentLoaded", function () {
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get("token");

        if (!token) {
            const alertBox = document.getElementById("alertBox");
            if (alertBox) {
                alertBox.style.display = "block";
                alertBox.className = "alert-box error";
                alertBox.innerHTML = "Invalid or expired security token access.";
            }
            resetPasswordForm.style.display = "none";
            return;
        }

        const tokenInput = document.getElementById("auth_token");
        if (tokenInput) {
            tokenInput.value = token;
        }
    });

    resetPasswordForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const alertBox = document.getElementById("alertBox");
        const submitBtn = document.getElementById("submitBtn");

        const newPwd = document.getElementById("new_pwd").value;
        const confirmPwd = document.getElementById("confirm_pwd").value;

        if (newPwd.length < 8) {
            if (alertBox) {
                alertBox.style.display = "block";
                alertBox.className = "alert-box error";
                alertBox.innerHTML = "Password must be at least 8 characters long.";
            }
            return;
        }

        if (newPwd !== confirmPwd) {
            if (alertBox) {
                alertBox.style.display = "block";
                alertBox.className = "alert-box error";
                alertBox.innerHTML = "Passwords do not match! Check your typing.";
            }
            return;
        }

        if (submitBtn) submitBtn.innerText = "CHANGING...";
        const formData = new FormData(this);

        fetch("api/api_reset_password.php", {
            method: "POST",
            body: formData,
        })
            .then((res) => res.json())
            .then((data) => {
                if (alertBox) {
                    alertBox.style.display = "block";
                    alertBox.className = "alert-box " + data.status;
                    alertBox.innerHTML = data.message;
                }

                if (data.status === "success") {
                    setTimeout(() => {
                        window.location.href = "login.html";
                    }, 2500);
                }
            })
            .catch((err) => {
                if (alertBox) {
                    alertBox.style.display = "block";
                    alertBox.className = "alert-box error";
                    alertBox.innerHTML = "Server failure.";
                }
            })
            .finally(() => {
                if (submitBtn) submitBtn.innerText = "CONFIRM RESET";
            });
    });
}

// 15. HANDLE PRODUCT DETAIL PAGE LOGIC
document.addEventListener("DOMContentLoaded", function () {
    const detailWrapper = document.getElementById('productDetailWrapper');
    
    if (detailWrapper) {
        const urlParams = new URLSearchParams(window.location.search);
        let productId = urlParams.get('id');
        
        if (productId && productId.includes('#')) {
            productId = productId.split('#')[0];
        }

        if (!productId) {
            detailWrapper.innerHTML = "<h2 style='text-align:center; padding: 100px; color: var(--primary-red);'>Invalid Link: Product ID is missing.</h2>";
            return;
        }

        fetch('api/api_get_product_detail.php?id=' + productId)
            .then(res => res.text())
            .then(text => {
                try {
                    const data = JSON.parse(text);
                    if (data.status === 'success' && data.data) {
                        const p = data.data;
                        document.title = p.Name + " | ASUS Gear";
                        
                        if (document.getElementById('breadcrumbName')) document.getElementById('breadcrumbName').innerText = p.Name;
                        if (document.getElementById('detailName')) document.getElementById('detailName').innerText = p.Name;
                        if (document.getElementById('detailBrand')) document.getElementById('detailBrand').innerText = p.BrandLine || "ASUS";
                        if (document.getElementById('detailImage')) document.getElementById('detailImage').src = p.ImageURL;
                        if (document.getElementById('detailDesc')) document.getElementById('detailDesc').innerHTML = p.Description || "No description available.";
                        
                        const priceHtml = p.OldPrice && parseFloat(p.OldPrice) > parseFloat(p.Price) 
                            ? `<span style="text-decoration: line-through; color: #b2bec3; font-size: 18px; margin-right: 10px;">$${parseFloat(p.OldPrice).toFixed(2)}</span><span style="color: var(--primary-red);">$${parseFloat(p.Price).toFixed(2)}</span>`
                            : `<span style="color: var(--primary-red);">$${parseFloat(p.Price).toFixed(2)}</span>`;
                        if (document.getElementById('detailPrice')) document.getElementById('detailPrice').innerHTML = priceHtml;
                        
                        const isOutOfStock = parseInt(p.StockQuantity) <= 0;
                        if (document.getElementById('detailStock')) {
                            document.getElementById('detailStock').innerText = isOutOfStock ? "Out of Stock" : `✓ In Stock (${p.StockQuantity} units)`;
                            document.getElementById('detailStock').style.color = isOutOfStock ? "var(--primary-red)" : "#00b894";
                        }
                        
                        if (document.getElementById('specLatency')) document.getElementById('specLatency').innerText = p.WirelessLatency || "N/A";
                        if (document.getElementById('specAudio')) document.getElementById('specAudio').innerText = p.SurroundSound || "N/A";
                        if (document.getElementById('specMic')) document.getElementById('specMic').innerText = p.NoiseCanceling || "N/A";
                        
                        const btnAddToCart = document.getElementById('btnAddToCartDetail');
                        const btnBuyNow = document.getElementById('btnBuyNowDetail');
                        const qtyInput = document.getElementById('detailQty');
                        
                        if (isOutOfStock) {
                            if (btnAddToCart) { btnAddToCart.disabled = true; btnAddToCart.innerText = "UNAVAILABLE"; }
                            if (btnBuyNow) { btnBuyNow.disabled = true; btnBuyNow.style.background = "#b2bec3"; }
                        } else {
                            if (btnAddToCart) btnAddToCart.addEventListener('click', () => {
                                let q = qtyInput ? parseInt(qtyInput.value) : 1;
                                if(typeof addToCart === 'function') addToCart(p.ProductID, q);
                                else if(typeof window.addToCartFast === 'function') window.addToCartFast(p.ProductID, q);
                            });
                            if (btnBuyNow) btnBuyNow.addEventListener('click', () => {
                                let q = qtyInput ? parseInt(qtyInput.value) : 1;
                                if(typeof buyNow === 'function') buyNow(p.ProductID, q);
                                else if(typeof window.buyNowFast === 'function') window.buyNowFast(p.ProductID, q);
                            });
                        }

                        const revProdId = document.getElementById('rev_product_id');
                        if (revProdId) revProdId.value = p.ProductID;

                        const reviewFormContainer = document.getElementById('reviewFormContainer');
                        if (reviewFormContainer) {
                            reviewFormContainer.style.display = data.can_review ? 'block' : 'none';
                        }
                    } else {
                        detailWrapper.innerHTML = `<h2 style='text-align:center; padding: 100px; color: var(--primary-red);'>${data.message || 'Product not found.'}</h2>`;
                    }
                } catch (e) {
                    console.error("API Error (Not JSON):", text);
                    detailWrapper.innerHTML = `<h2 style='text-align:center; padding: 100px; color: var(--primary-red);'>Server Error. Please check Console.</h2>`;
                }
            })
            .catch(err => {
                detailWrapper.innerHTML = `<h2 style='text-align:center; padding: 100px; color: var(--primary-red);'>Network Connection Failed.</h2>`;
            });

        fetch('api/api_get_reviews.php?id=' + productId)
            .then(res => res.text())
            .then(text => {
                const reviewsList = document.getElementById('dynamicReviewsList');
                if (!reviewsList) return;
                
                try {
                    const data = JSON.parse(text);
                    if (data.status === 'success') {
                        if (data.data.length > 0) {
                            reviewsList.innerHTML = '';
                            data.data.forEach(r => {
                                let stars = "★".repeat(parseInt(r.Rating)) + "☆".repeat(5 - parseInt(r.Rating));
                                reviewsList.innerHTML += `
                                    <div class="review-item" style="border-bottom: 1px solid #eee; padding: 20px 0;">
                                        <div style="font-weight: bold; color: var(--text-main); margin-bottom: 8px; font-size: 16px;">
                                            👤 ${r.Username} 
                                            <span style="color: #f39c12; font-size: 15px; margin-left: 10px;">${stars}</span>
                                        </div>
                                        <div style="color: #2d3436; font-size: 15px; line-height: 1.5;">${r.Comment}</div>
                                        <div style="color: #b2bec3; font-size: 12px; margin-top: 10px;">🕒 ${r.CreatedAt}</div>
                                    </div>
                                `;
                            });
                        } else {
                            reviewsList.innerHTML = '<div style="color: #636e72; padding: 20px 0; font-style: italic;">No reviews yet. Purchase this product to be the first to review!</div>';
                        }
                    } else {
                        reviewsList.innerHTML = `<div style="color: var(--primary-red); padding: 20px 0; font-weight: bold;">Failed to load reviews.</div>`;
                    }
                } catch (e) {
                    console.error("Review API Error:", text);
                    reviewsList.innerHTML = '<div style="color: var(--primary-red); padding: 20px 0; font-weight: bold;">System error while loading reviews.</div>';
                }
            })
            .catch(e => {
                const reviewsList = document.getElementById('dynamicReviewsList');
                if (reviewsList) reviewsList.innerHTML = '<div style="color: var(--primary-red); padding: 20px 0; font-weight: bold;">Network error while loading reviews.</div>';
            });
        
        const reviewForm = document.getElementById("reviewForm");
        if (reviewForm) {
            reviewForm.addEventListener("submit", function (e) {
                e.preventDefault();
                const submitBtn = this.querySelector('button[type="submit"]');
                const originalText = submitBtn.innerText;
                submitBtn.innerText = "SUBMITTING...";
                submitBtn.disabled = true;

                fetch("api/api_add_review.php", { method: "POST", body: new FormData(this) })
                    .then(res => res.json())
                    .then(data => {
                        alert(data.message);
                        if (data.status === "success") {
                            window.location.reload();
                        }
                    })
                    .finally(() => {
                        submitBtn.innerText = originalText;
                        submitBtn.disabled = false;
                    });
            });
        }
    }
});