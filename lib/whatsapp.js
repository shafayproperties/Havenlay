// Havenlay WhatsApp Configuration
// Country code first, without + or spaces.

export const WHATSAPP_NUMBER = "2349045788664";

export const whatsappLink = (message) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

export const whatsapp = {
  // General enquiries
  general: whatsappLink(
    "Hello Havenlay,\n\nI recently came across your platform and would love to learn more about your services.\n\nI'd appreciate some information on how Havenlay works, the accommodation options available, how reservations are made, and the additional services you offer to guests.\n\nCould someone kindly guide me through the process and answer a few questions I have?\n\nThank you."
  ),

  // Concierge services
  concierge: whatsappLink(
    "Hello Havenlay,\n\nI'm interested in your concierge services and would love to know more about how they work.\n\nI noticed that you offer services such as airport pickup, private chef arrangements, and executive security.\n\nI'd like to understand how I can request these services, whether they can be arranged alongside an accommodation booking, how the pricing works, and how far in advance I need to make a request.\n\nI'd also appreciate some clarification on how the arrangements are coordinated and confirmed before arrival.\n\nCould you kindly share more details about the available options and how I can get started?\n\nThank you."
  ),

  // Airport pickup
  airportPickup: whatsappLink(
    "Hello Havenlay,\n\nI'm interested in arranging airport pickup for an upcoming stay and would like to know more about your airport transfer service.\n\nCould you please provide information on the available pickup options, pricing, how the service is coordinated, and whether airport transfers can be arranged to and from my accommodation?\n\nI'd also like to know what details you require from me, such as flight information, arrival time, and destination, and how early I should make the request.\n\nI look forward to your response.\n\nThank you."
  ),

  // Private chef
  privateChef: whatsappLink(
    "Hello Havenlay,\n\nI'd love to find out more about your private chef service.\n\nI'm interested in having a chef arranged during my stay and would like to know how the service works, the available meal options, menu customisation, and the associated costs.\n\nCan guests communicate their preferred cuisines, dietary requirements, and meal schedules in advance? Also, how are the chef arrangements coordinated with the accommodation host?\n\nI'd appreciate more information on availability, booking requirements, and how to make a reservation.\n\nThank you."
  ),

  // Executive security
  executiveSecurity: whatsappLink(
    "Hello Havenlay,\n\nI'm interested in your executive security service and would like to understand how it works.\n\nCould you please provide more information about the security arrangements available, the level of coverage offered, how the service is coordinated during a guest's stay, and the associated pricing?\n\nI'd also like to know whether the service can be arranged for the entire duration of a stay or for specific occasions, and what information is required to make a request.\n\nKindly share more details on availability and the booking process.\n\nThank you."
  ),

  // Property booking
  booking: (stayName) =>
    whatsappLink(
      `Hello Havenlay,\n\nI'm interested in booking ${stayName} and would like to make an enquiry.\n\nCould you please confirm whether this property is available for my preferred dates and share the current rates, booking requirements, and payment process?\n\nI'd also appreciate information about the property's amenities, check-in and check-out arrangements, and any additional services I can request during my stay.\n\nPlease let me know the next steps to secure a reservation.\n\nThank you.`
    ),

  // Help choosing a stay, including whatever the visitor has filtered by
  stayMatch: ({ type, area, budget, guests } = {}) => {
    const wants = [
      type && type !== "All" && `Property type: ${type}`,
      area && `Area: ${area}`,
      budget && `Budget: up to ₦${Number(budget).toLocaleString("en-NG")} per night`,
      guests && `Guests: ${guests}`,
    ].filter(Boolean);

    return whatsappLink(
      `Hello Havenlay,\n\nI'm looking for a place to stay and would love help choosing the right one.${
        wants.length ? `\n\nWhat I'm looking for:\n${wants.join("\n")}` : ""
      }\n\nCould you please suggest available stays and share the rates and booking steps? I will send my preferred dates.\n\nThank you.`
    );
  },
};
