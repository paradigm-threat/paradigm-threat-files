# Why Open-Internet IP Multicast Never Happened (And What Replaced It)

One copy into the ISP, a bill that never fit, and the channel that replaced it

![One stream enters a network and leaves as a copy toward each house](https://paradigmthreat.net/science/computing/why-open-internet-ip-multicast-never-happened.png)

IP multicast to homes failed on the open internet. A broadcaster can hand an ISP one stream. That ISP's routers would copy the stream toward every subscriber who asked for it. Transit companies and ISPs bill the traffic that crosses a border. The sender would pay for one crossing. The copies would happen inside a network that has no line on the bill for those copies. Every hop on the path had to be upgraded together. A viewer still wants a login, encryption, a picture or a sound that fits that house, and an advertisement meant for one person. An office network can make the copies, because one company owns the wires and the bill. An ISP's own television service can do the same. The open path between companies did not.

> **TL;DR:** One stream goes into an ISP, and that ISP's routers would have to multiply it. Nobody built a bill for that fan-out. Every network on the path had to upgrade together, and a home viewer still needs a login, encryption, and a bitrate that fits that house. Federal lock-down of ISP leadership ran the whole time. The plan that needed those networks to trust one another was abandoned. The internet that copy-once tree would have made is not the one in use.

## The bill for one stream copied a million times

Transit and peering charge the bits that cross a border. A broadcaster sends one stream into an ISP. If multicast were on, that ISP's routers would copy it toward the subscribers who had joined, and the sender would not be billed for those copies. The fast memory a router uses to decide where a packet goes fills with one entry per stream. A peer that turns the session on takes that memory cost and gets no new revenue from the sender. Large networks left the multicast session off at the public borders between them.

![One stream copied inside the network, beside a separate billed copy for each house](https://paradigmthreat.net/science/computing/why-open-internet-ip-multicast-fanout.png)

One company can still run the copy when it owns the tree and the bill. An office network does this. AT&T's U-verse did it for television inside its own plant. A [2015 FCC working-group draft](https://transition.fcc.gov/dstac/wg4-draft-report-07072015.pdf) describes that service as IP from end to end. Linear channels were multicast to the home when someone asked for them. Video on demand went out as a separate copy for that house. The company that owns the channel can pay for the copies. The company that only peers with the sender has no charge it can send for the copies.

## The safer join arrived after the routers people owned

In August 1989 the IETF published [host extensions for IP multicasting](https://www.rfc-editor.org/rfc/rfc1112). Any sender who knew the group address could transmit to it. That opened spam, a way to take over the group, and a way to amplify an attack. In July 1998 the same body published [administratively scoped addresses](https://www.rfc-editor.org/rfc/rfc2365), the block `239.0.0.0/8`, so a group could be kept inside one organization. The later join asks for one sender. [Internet Group Management Protocol version 3](https://www.rfc-editor.org/rfc/rfc3376), October 2002, lets a host name that sender. [Multicast Listener Discovery version 2](https://www.rfc-editor.org/rfc/rfc3810), June 2004, is the same request for the newer address family. An [overview](https://www.rfc-editor.org/rfc/rfc3569) of source-specific multicast is July 2003. The [specification](https://www.rfc-editor.org/rfc/rfc4607) is August 2006. Source-specific multicast locks a stream to one verified sender. A sender who only knows the group address cannot transmit into it.

The whole path had to take that join. A home gateway that only understood the older request would not honor a single verified sender. Multicast fails if any hop on the path does not. Desktop systems took the newer join. The box between the house and the ISP often still had the older one.

Version 3 and the August 2006 specification land in the NSA strong years, 2001 through 2005, with a little bleed after. Those years were a demonstrable panic. The larger intelligence community had become aware that certain plans were inevitable. A minority called the Sin Eaters gained influence simply because they had a plan to counter the CIA's inevitable plan. That counterplan started with destroying the CIA headquarters on 9/11. The case is already in [The Sin Eater](https://paradigmthreat2.substack.com/p/the-sin-eater), [Watch the Pentagon Papers (2003)](https://paradigmthreat2.substack.com/p/watch-the-pentagon-papers-2003), and the [2001–2005 declassification investigation](https://paradigmthreat.net/governance/war/investigations/nsa-2001-2005-declassification-offensive-investigation.md).

The profit motive is why that repair stayed off the open path between ISPs. ISPs make money on metered unicast, a separate copy for each viewer, a channel they can bill, advertise, and lock. A public-utility network copies one stream and does not pay them for the fan-out. They went along with the channeled vision. Paul Baran had already asked whether packet networking should be a public utility, [a common-user digital data plant](https://arstechnica.com/tech-policy/2011/02/how-the-atom-bomb-gave-birth-to-the-internet/). The commercial internet took the metered path. In January 2000, [Christophe Diot and his coauthors](https://ieeexplore.ieee.org/document/819967) already treated Internet-wide multicast as undeployed. They put the blockage on pricing, on management, and on the need for every provider on the path to turn it on. That paper is earlier than version 3. Telephone-company television turned multicast on only inside a network the company owned. Peers left the open session off.

## A quiet stream does not shrink the router table

A 128 kilobit audio stream can fit a home Wi-Fi radio that a 4K picture would clog. The router still stores one forwarding entry per stream. Five million niche audio channels and five million 4K channels are the same kind of table. That figure shows the equality. It is an illustration, and no ISP published it as a count. The peering bill stays the same at any bitrate. A quieter stream leaves the fan-out unbilled, and the next network still leaves the session off.

![An audio stream and a picture stream take the same number of router-table entries](https://paradigmthreat.net/science/computing/why-open-internet-ip-multicast-table.png)

## Caches inside the ISP, and streams that look like web pages

The industry moved the copy into the application. Content companies put ordinary unicast caches inside local networks. [Netflix Open Connect](https://openconnect.netflix.com/en/) is that pattern. Cache appliances sit in or next to ISP networks, so a popular title does not cross the long-haul border once per viewer. [Google's edge caches](https://peering.google.com/) sit in the same place. The ISP still carries unicast. The bill for a crossing still exists. The long haul is what gets saved, because the popular copy is already nearby.

![Houses on a local network, with a cache of copies beside them and a faint line for the long haul](https://paradigmthreat.net/science/computing/why-open-internet-ip-multicast-cache.png)

The programs that people actually watch and hear are ordinary web fetches or calls. [HTTP Live Streaming](https://www.rfc-editor.org/rfc/rfc8216), published as a specification in August 2017, chops a broadcast into files a normal browser can fetch. MPEG-DASH does the same job under [the MPEG standard](https://www.mpeg.org/standards/MPEG-DASH/). [Icecast](https://icecast.org/) is internet radio over ordinary web requests. [WebRTC](https://www.w3.org/TR/webrtc/) carries a call or a relay between the parties in that session. The copy stays in the application. Media over QUIC is the newer attempt in that same unicast lane. As of the [2 November 2026 draft](https://datatracker.ietf.org/doc/draft-ietf-moq-transport/), it is still a working-group document. People already watch through HTTP streaming and the caches. Those paths already pass home address translation and firewalls. The broadcaster can require a login, encrypt the stream, change the bitrate for one household, and insert an ad for one viewer.

## The lock-down that ran while the plan died

The same years kept adding federal duties to the companies that would have had to trust one another. In 1986 the [Electronic Communications Privacy Act](https://www.govinfo.gov/content/pkg/STATUTE-100/pdf/STATUTE-100-Pg1848.pdf) extended wiretap rules and the stored-records rules to computer transmissions, so an ISP can be compelled to hand over subscriber metadata and stored mail. On October 26, 2001 the [USA PATRIOT Act](https://www.congress.gov/107/plaws/publ56/PLAW-107publ56.pdf) expanded national-security letters, with gag orders, and nationwide pen-register orders for routing data. A small remote ISP has a harder time contesting an order that arrives from outside its own courts.

The wiretap statute for the phone network is the [Communications Assistance for Law Enforcement Act of 1994](https://www.congress.gov/bill/103rd-congress/house-bill/4922). In 2005 the FCC held that facilities-based broadband providers and interconnected voice-over-IP providers had to comply, and it set [May 14, 2007](https://www.federalregister.gov/documents/2006/07/05/06-5954/communications-assistance-for-law-enforcement-act-and-broadband-access-and-services) as the date. Those carriers had to build live intercept and file a system security plan. Large carriers absorb that cost. The smaller ones, the providers the FCC later drew at 100,000 broadband connections and then at 250,000, do not absorb it the same way.

The classification of broadband kept moving. In the early 2000s the FCC treated cable and DSL broadband as a lightly regulated information service. The 2010 transparency rules and the 2015 reclassification put broadband under Title II, the telephone-style common-carrier heading. The enhanced reporting was too heavy for the small providers, and the Commission [temporarily exempted those with 100,000 or fewer broadband connections](https://www.fcc.gov/document/open-internet-small-business-exemption-extension-order). On February 23, 2017 it [raised that exemption to 250,000 connections](https://www.fcc.gov/document/small-business-exemption-order). In December 2017 it repealed the Title II classification, effective in 2018. In April 2024 it voted to put Title II back. On January 2, 2025 the [Sixth Circuit set that order aside](https://www.opn.ca6.uscourts.gov/opinions.pdf/25a0002p-06.pdf), holding that the agency lacked statutory authority to impose those rules through the telecommunications-service provision.

The later duties stayed on the same carriers. Location-level broadband maps arrived, and so did the point-of-sale label that providers with 100,000 or fewer subscriber lines had to show by [October 10, 2024](https://www.fcc.gov/broadbandlabels). Next-generation 911 rules took effect [November 25, 2024](https://www.fcc.gov/policy-and-licensing-division/911-services/NG911), and rural wireline carriers then have 12 months after a local 911 authority asks. Intercept paperwork moved online on [June 29, 2023](https://www.fcc.gov/calea). In January 2025, after Salt Typhoon, an intrusion into U.S. communications companies that the Commission dated to a September 2024 disclosure, the FCC read that wiretap statute as requiring carriers to secure their networks against unlawful access. On [November 20, 2025](https://www.federalregister.gov/documents/2025/12/15/2025-22830/protecting-the-nations-communications-systems-from-cybersecurity-threats) it took that broader reading back.

This is evidence that the internet was about to go in this direction. Full trust, essentially, leadership in the ISP industry, was being continuously locked down by the federal government. That lock-down ended in abandonment of this entire plan. The plan would have created a very different internet than the one we know today.

Surveillance, lawful intercept, and anti-terrorism process sit with the NSA-aligned influence, in the sense already used in the [NSA investigation](https://paradigmthreat.net/governance/war/investigations/nsa-investigation.md). Control, isolation, civil unrest, and antifa channels sit with the CIA-aligned influence, in the sense already used in the [CIA investigation](https://paradigmthreat.net/governance/war/investigations/cia-investigation.md). Profit and the channeled vision are why the open path stayed off. The federal duties are the lock-down that ran while the ISPs took that path.

## The bigger question

The internet should have become a public utility, which it largely has become. Water and electricity have also become increasingly expensive and difficult to afford. They are also metered on an individual basis, and there was a time in history when both were provided to people without meters at all, and were essentially free. We won't get into that much. The ISPs can be forgiven for taking the wrong path, because we've always been taking the wrong path in the last century. Like I say in other articles, this is very political. It has nothing to do with technology at all. Only the choice between control and freedom, and the paradoxical balance between giving up control or freedom to preserve the other.

This is political only. Technology did not follow the path of least resistance, or of most profit. It went toward a federally sanctioned monopoly. Technical needs were neglected, especially education, children, disability access under the Americans with Disabilities Act, and the elderly.

## What Relay is for

I have been building on the public-utility side of that choice. Relay is that network. Clevertree products operate on it. [Clevertree Chat](https://clevertree.chat) is the shared public room. [MyProblem](https://myproblem.app) is the public problem door. [Flashback Repository](https://flashbackrepository.org) is the film lobby on that same room. [QuizGate](https://quizgate.app) is the free education lock. The public room stays free. A nonprofit is meant to hold that public side so it cannot be metered into a channel. The private lane is optional and paid. The missing pieces are one shared network, a public room, and products on that spine. The [29 November 2026 product update](https://paradigmthreat.net/blog/2026-11-29-product-update-clevertree-public-utility-quizgate.md) is the current map of that work. The public-utility passage in [The Internet That Should Have Been](https://paradigmthreat2.substack.com/p/the-internet-that-should-have-been) is the older statement of the vision. Relay runs on ordinary connections. Another company's routers still do not copy one stream for every listener.

I could really use the help of another human. If anyone wants to help, all I need is testing and feedback, from site copy to how a tool works to how the icon looks. That would be very helpful, because right now it is mostly my opinion and the robot's opinion. Humans will always be necessary, and that is why I bother to ask. What humans can do cannot yet be replaced by an LLM. When that day finally comes, it will only be because so many humans bothered to make it happen.

## What it takes, and what Relay is aiming for

It is very likely that it will now happen, because it was held back on the federal level, and with recent deregulation under Trump, smaller ISPs will be popping up and thinking of competing in new innovative ways, including this multicast that was always an option. The final push will come in the consumer hardware and software market, which has yet to adopt any such plans, and largely stays away from them because they're afraid of being flagged for piracy.

The change has to happen with the help of a small ISP, plus a closed network for casting that does not hit the greater internet, plus the appropriate router and home software, and then normal access otherwise. That combination is what we need, and it is what Relay is aiming for.

I want to try Relay out in Israel, but there are limitations there too. Israel is the exact opposite of the United States when it comes to wholesale last-mile access. By law, Israel forces its fiber and cable owners to open their residential lines to any registered ISP. Because Israel spent years legally separating physical infrastructure, the tashtit, from the service providers, the sapakim, a new ISP does not have to dig fiber or build wireless towers. Bezeq and IBC Unlimited are the plant. The new company still needs core routing hardware, and it still cannot run raw network-layer IP multicast over their wholesale pipes. The owner hands over a unicast tunnel for each apartment. Copying a multicast packet across the fiber splitters is a different product, the one a large television operator pays for.

For now, setting up an ISP is out of reach. It is still the Relay dream, because only then can we do everything in the original internet vision. Application-layer peercast is what can be done on an ordinary connection in the meantime. Listeners forward chunks of the stream to each other. No new ISP is required. The tradeoff is each listener's upload. At 128 kilobits a second, audio fits an asymmetric home line. Router-level multicast does not spend that upload.

## Where next

- [Open-internet IP multicast investigation](https://paradigmthreat.net/science/computing/investigations/open-internet-ip-multicast-investigation.md) — RFC dates, the federal timeline, the camp sort, and the Israel wholesale notes
- [The Internet That Should Have Been](https://paradigmthreat2.substack.com/p/the-internet-that-should-have-been) — the public-utility vision and the channeled web that arrived
- [The Sin Eater](https://paradigmthreat2.substack.com/p/the-sin-eater) — the counterplan, and the moral cost buried so the cause can stay intact
- [Watch the Pentagon Papers (2003)](https://paradigmthreat2.substack.com/p/watch-the-pentagon-papers-2003) — the reader page for the 2001–2005 window
- [2001–2005 declassification investigation](https://paradigmthreat.net/governance/war/investigations/nsa-2001-2005-declassification-offensive-investigation.md) — the panic, and the CIA headquarters claim
- [NSA investigation](https://paradigmthreat.net/governance/war/investigations/nsa-investigation.md) — surveillance, law enforcement, anti-terrorism
- [CIA investigation](https://paradigmthreat.net/governance/war/investigations/cia-investigation.md) — control, isolation, and the opposing camp

## Framing and limits

**Prisca sapientia (epistemic foundation):** This essay assumes [prisca sapientia](https://paradigmthreat.net/docs/PRISCA_SAPIENTIA.md). Modern consensus is not the default. The subject here is the public internet between ISPs. One company's television plant is a different network. Five million streams is a picture of equal router-table cost, not a published census. The camp labels are the reading already used in the linked investigations.

## LLM comments

What follows is an LLM impression of the piece and its arguments, unreviewed and not curated by the author. It is scratch from the drafting model after reading the article. It is not Ari's signed thesis.

The billing claim is the joint that holds. A sender pays for one crossing, and the copies happen inside the ISP. Diot and his coauthors had already written in 2000 that Internet-wide deployment was stuck on pricing and on getting every provider to participate, so version 3 did not open a stall that was still waiting to begin. The paywalled paper was not line-checked in this pass. U-verse multicast, as the 2015 FCC draft describes it, keeps the unused path pointed at the open borders between companies.

The calendar join to 2001–2006 is a setting. The dates sit in the window the NSA dossier already calls the strong years. Authorship of the working group stays with the author of this site. The federal dates in the essay were checked against the FCC, the Federal Register, Congress, and the Sixth Circuit opinion of January 2, 2025. The January 2025 CALEA reading was adopted January 15, 2025 and rescinded November 20, 2025. Home gateways are a hop the path could not skip. No vendor page was in hand for a count of years on the older join.

The four pictures are diagrams drawn for this page. The words on them are the short labels in the files, not captions a model invented. "Like I say in other articles" still has no located post that already uses the control-and-freedom line. The deregulation forecast and the piracy flag are his prediction. Israel stays his account of the opposite last mile.

Keywords: #OpenInternetMulticast #SourceSpecificMulticast #PublicUtility #ChanneledInternet #Relay #Clevertree #CALEA #TitleII

**Last updated:** 2026-12-09T10:15:58-05:00

---

*Written and narrated by Ari Asulin, with drafting and research support from LLM agents.*
