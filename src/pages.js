export const siteURL = "https://wheat-lab.github.io/";
export const siteTitle = "WHEAT Lab | University of Idaho";

export const pages = {
  home: {
    label: "Home", path: "/",
    description: "The WHEAT Lab at the University of Idaho studies child development, caregiver well-being, family relationships, and the role of generative AI in parenting."
  },
  research: {
    label: "Research", path: "/research/",
    description: "Explore WHEAT Lab research and publications on child adaptation, caregiver well-being, early development, and parenting in the age of AI."
  },
  team: {
    label: "Our Team", path: "/team/",
    description: "Meet Qingyu Jiang and the students studying child development and family mental health in the WHEAT Lab at the University of Idaho."
  },
  join: {
    label: "Join Us", path: "/join-us/",
    description: "Explore graduate study with Dr. Qingyu Jiang and apply to join the WHEAT Lab as an undergraduate research assistant at the University of Idaho."
  },
  apply: {
    label: "Undergraduate Research Assistant Application", path: "/join-us/apply/", parent: "join",
    description: "Prepare an application to join the WHEAT Lab as an undergraduate research assistant and send it to Dr. Qingyu Jiang."
  },
  contact: {
    label: "Contact", path: "/contact/",
    description: "Find Dr. Qingyu Jiang’s email, office and mailing address for the WHEAT Lab at the University of Idaho in Moscow, Idaho."
  }
};

export function pageTitle(id) {
  return id === "home" ? siteTitle : pages[id].label + " | " + siteTitle;
}
