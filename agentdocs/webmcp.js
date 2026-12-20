(function () {
    const features = {
      platform: "AdControl & AdControl Learning",
      url: "https://marketing.nevatal.id",
      languages: ["en", "ru", "zh-CN", "ja", "id", "es"],
      features: [
        {
          id: "courses",
          name: "Structured Courses & Learning Paths",
          routes: ["/courses", "/topics", "/learning-paths", "/my-learning"],
          description: "Free self-paced marketing courses covering SEO, GEO, SEM, affiliate publishing, analytics, and conversion optimization."
        },
        {
          id: "writing-studio",
          name: "Writing & Author Studio",
          routes: ["/author", "/author/courses/new"],
          description: "Role-based editorial studio with modules, Markdown lessons, video embeds, resources, revision history, and review/approval/publication workflows."
        },
        {
          id: "practice-game",
          name: "Interactive Quizzes & Marketing Practice Game",
          routes: ["/#practice-game", "/courses"],
          description: "Instant 5-round Marketing & Measurement Challenge game on the landing page plus server-graded lesson quizzes with explanations."
        },
        {
          id: "ad-control",
          name: "Ad Delivery, SEO & Automation",
          routes: ["/dashboard", "/docs", "/become-a-publisher", "/become-a-client"],
          description: "Self-hosted ad placement SDK, DNS domain verification, first-party /r/ affiliate links, conversion webhooks, CRM, GEO audits, and automation workflows."
        }
      ]
    };
    const tools = [
      {
        name: "get_adcontrol_learning_info",
        description: "Get the site name, description, features, and API location for AdControl Learning.",
        inputSchema: { type: "object", properties: {} },
        execute: async function () {
          const res = await fetch("/.well-known/agent-card.json");
          return await res.json();
        }
      },
      {
        name: "get_adcontrol_features",
        description: "Get structured details about AdControl courses, writing & author studio, interactive practice game, ad delivery SDK, and supported languages.",
        inputSchema: { type: "object", properties: {} },
        execute: async function () {
          return features;
        }
      },
      {
        name: "search_adcontrol_courses",
        description: "Search public AdControl Learning courses by optional keyword query.",
        inputSchema: {
          type: "object",
          properties: {
            q: { type: "string", description: "Optional search keyword" }
          }
        },
        execute: async function (args) {
          const q = args && args.q ? "?q=" + encodeURIComponent(String(args.q)) : "";
          const res = await fetch("/api/v3/catalog/courses" + q);
          return await res.json();
        }
      }
    ];
    function registerTools() {
      const mc = (typeof navigator !== "undefined" && navigator.modelContext) ||
        (typeof document !== "undefined" && document.modelContext);
      if (!mc) return;
      if (typeof mc.provideContext === "function") {
        try { mc.provideContext({ tools: tools }); } catch (e) {}
      }
      if (typeof mc.registerTool === "function") {
        tools.forEach(function (tool) {
          try { mc.registerTool(tool); } catch (e) {}
        });
      }
    }
    registerTools();
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", registerTools);
    }
    window.addEventListener("load", registerTools);
    let count = 0;
    const interval = setInterval(function () {
      registerTools();
      if (++count > 20) clearInterval(interval);
    }, 250);
  })();
