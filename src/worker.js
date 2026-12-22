// One canonical address: http:// and www. go to https://dayriteapp.com with a single 301.
const HOST = "dayriteapp.com";
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname !== HOST || url.protocol !== "https:") {
      url.hostname = HOST; url.protocol = "https:"; url.port = "";
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
