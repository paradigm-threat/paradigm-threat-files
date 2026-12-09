# Investigation: Open-internet IP multicast — billing, version 3, the federal lock-down, and the Israel last mile

> **TL;DR:** Open-path IP multicast between ISPs did not become the public internet. [RFC 1112](https://www.rfc-editor.org/rfc/rfc1112) (August 1989) let any sender transmit to a group. Scoped addresses are [RFC 2365](https://www.rfc-editor.org/rfc/rfc2365) (July 1998). IGMPv3 is [RFC 3376](https://www.rfc-editor.org/rfc/rfc3376) (October 2002). SSM is [RFC 4607](https://www.rfc-editor.org/rfc/rfc4607) (August 2006). Diot et al., *IEEE Network*, January/February 2000, already treated Internet-wide deployment as stuck on pricing and cooperation. AT&T U-verse multicast is inside one operator, per a 2015 FCC working-group draft. The federal timeline below is the lock-down that ran alongside that choice. Camp marks use the author's NSA / CIA gloss and do not explain the abandonment by themselves. Israel wholesale access is his trial context and is **Open** until Ministry pages are opened. Reader essay: [Why Open-Internet IP Multicast Never Happened](https://paradigmthreat.net/science/computing/why-open-internet-ip-multicast-never-happened.md).

**Status:** Open — RFC and FCC rows checked in this pass are marked Documented. Israel registry figures, the piracy-flag claim, and a named Trump deregulation that produces new multicast ISPs stay Open.

## Guide (read order)

1. Author's originating thesis
2. Multicast receipts
3. Stress-test of the version-3 assumption
4. Federal timeline
5. Camp sort
6. What the timeline does not contain
7. Israel, the opposite last mile
8. Open questions
9. Limits

## 1. Author's originating thesis

**Author.** The strong years are 2001 through 2005, with a little bleed. A demonstrable state of panic. The larger intelligence community became aware of the inevitability of certain plans, and a minority within the community called the Sin Eaters gained influence simply because they had a plan to counter the inevitable plan of the CIA. That started with destroying the CIA headquarters on 9/11.

That case is already carried by [The Sin Eater](https://paradigmthreat2.substack.com/p/the-sin-eater), [Watch the Pentagon Papers (2003)](https://paradigmthreat2.substack.com/p/watch-the-pentagon-papers-2003), the [2001–2005 declassification investigation](https://paradigmthreat.net/governance/war/investigations/nsa-2001-2005-declassification-offensive-investigation.md), and the [NSA investigation](https://paradigmthreat.net/governance/war/investigations/nsa-investigation.md). This file does not re-prove the collapse, the declassification list, or the film line. It asks what version 3 was doing inside that panic.

**Author.** Version 3 coincides with those years, when they accomplished a great deal and set the stage for the next couple of decades in which the CIA-aligned plans would rage and take over. The protocol is sitting there waiting for the fight to end. After twenty years the open path is still unused because no ISP has been willing to take the first plunge, and an ISP that did it would have reason to fear being blacklisted by the other networks.

**Author, later resolution.** The profit motive is enough. ISPs went along with the channeled vision of the internet rather than the public-utility vision. The internet should have become a public utility, which it largely has become. Water and electricity became expensive, metered, and hard to afford, after a time when both were provided without meters and were essentially free. The ISPs can be forgiven. We've always been taking the wrong path in the last century. This is very political. It has nothing to do with technology at all. Only the choice between control and freedom, and the paradoxical balance between giving up control or freedom to preserve the other. Technology did not follow the path of least resistance, or of most profit. It went toward a federally sanctioned monopoly. Technical needs were neglected, especially education, children, the ADA, and the elderly.

**Author, the work.** Relay is the public-utility attempt. Clevertree products operate on it. For now, setting up an ISP is out of reach. It is still the Relay dream, because only then can we do everything in the original internet vision. The change needs a small ISP, a closed network for casting that does not hit the greater internet, appropriate router and home software, and normal access otherwise. He wants to try Relay in Israel. Recent deregulation under Trump makes it likely, in his forecast, that smaller ISPs will compete in new ways, including multicast. Consumer hardware and software largely stay away because they're afraid of being flagged for piracy.

NSA-aligned, in his gloss, means surveillance, law enforcement, and anti-terrorism. CIA-aligned means control, isolation, civil unrest, and antifa channels. Standing language: [NSA investigation](https://paradigmthreat.net/governance/war/investigations/nsa-investigation.md), [CIA investigation](https://paradigmthreat.net/governance/war/investigations/cia-investigation.md).

## 2. Multicast receipts

| Claim | Page | Status |
| --- | --- | --- |
| August 1989 host extensions. Any host may transmit to a group address. | [RFC 1112](https://www.rfc-editor.org/rfc/rfc1112) | Documented |
| July 1998 administrative scope, `239.0.0.0/8` | [RFC 2365](https://www.rfc-editor.org/rfc/rfc2365) | Documented |
| October 2002 IGMPv3. A host can request a specific source. | [RFC 3376](https://www.rfc-editor.org/rfc/rfc3376) | Documented |
| July 2003 SSM overview | [RFC 3569](https://www.rfc-editor.org/rfc/rfc3569) | Documented |
| June 2004 MLDv2 | [RFC 3810](https://www.rfc-editor.org/rfc/rfc3810) | Documented |
| August 2006 SSM specification | [RFC 4607](https://www.rfc-editor.org/rfc/rfc4607) | Documented |
| January/February 2000. Diot, Levine, Lyles, Kassem, Balensiefen, "Deployment Issues for the IP Multicast Service and Architecture," *IEEE Network*. Internet-wide multicast treated as undeployed. The essay uses the paper for pricing, management, and the need for providers on the path to participate. It is not a cite for CDNs or for a named Tier-1 memo. | [IEEE Xplore 819967](https://ieeexplore.ieee.org/document/819967) | Documented as the paper's existence and date. The paywalled body was not re-read line by line in this pass. The deployment-stuck reading is the standard citation of that paper and is marked **Author-supported** until a free copy is checked sentence by sentence. |
| U-verse linear television is multicast inside AT&T's plant when requested. VoD is unicast. FiOS linear television in the same draft is a QAM overlay, not the multicast specimen. | [FCC DSTAC WG4 draft, 7 July 2015](https://transition.fcc.gov/dstac/wg4-draft-report-07072015.pdf) | Documented for U-verse multicast. FiOS is not used as a multicast example. |
| Netflix cache appliances inside or beside ISP networks | [Open Connect](https://openconnect.netflix.com/en/) | Documented |
| Google edge caches via its peering program | [peering.google.com](https://peering.google.com/) | Documented as Google's published edge-cache / peering program |
| HLS as a published specification, August 2017 | [RFC 8216](https://www.rfc-editor.org/rfc/rfc8216) | Documented |
| MPEG-DASH | [MPEG-DASH](https://www.mpeg.org/standards/MPEG-DASH/) | Documented as the standards home |
| Icecast, HTTP streaming for audio | [icecast.org](https://icecast.org/) | Documented |
| WebRTC is a browser real-time session, not network-layer multicast | [W3C WebRTC](https://www.w3.org/TR/webrtc/) | Documented |
| Media over QUIC transport, draft-ietf-moq-transport-23, 2 November 2026, still a working-group draft | [datatracker](https://datatracker.ietf.org/doc/draft-ietf-moq-transport/) | Documented |
| Automatic Multicast Tunneling, 2015, a tunnel for receivers that are not on a native multicast path | [RFC 7450](https://www.rfc-editor.org/rfc/rfc7450) | Documented. Not an essay section. |
| Paul Baran, public utility, "a common user digital data plant" | [Ars Technica, 2011, on Baran](https://arstechnica.com/tech-policy/2011/02/how-the-atom-bomb-gave-birth-to-the-internet/) | Documented as the secondary telling the essay uses. The Ars page is the link. The primary Baran paper was not re-opened here. |

The essay does not name a Tier-1 as the network that turned multicast off. **Author:** the fear of being cut off by other networks. **Documented behavior the essay uses:** multicast routing (PIM, MSDP) is left off public peering sessions. An abuse-list or de-peering case remains an open search in §8.

Home gateways and IGMPv2: no vendor census was opened. The essay says the path had to move together and that a gateway on the older join could not be assumed to honor a single sender. It does not say "for years" as a measured fact. **Open.**

## 3. Stress-test of the version-3 assumption

The October 2002 and August 2006 dates sit in the window the [2001–2005 investigation](https://paradigmthreat.net/governance/war/investigations/nsa-2001-2005-declassification-offensive-investigation.md) already calls the NSA-strong years, with bleed into 2006. The calendar overlap is **Documented**. Authorship of the working group, and any decision to hold the specification, stay **Author**.

Diot et al. (January/February 2000) is earlier than IGMPv3. The stall on the open path was already the subject of a deployment paper before version 3 existed. Host stacks implemented the newer join. U-verse implemented multicast inside one television plant. The thing still unused is open multicast across peering, where the sender, the transit network, and the home ISP are different companies.

SSM was the repair for any-source abuse. A fear of being blacklisted for amplification fits the 1989 model more cleanly than it fits the 2006 repair. No prefix blacklist for turning SSM on was located. The author's later resolution closes the mystery for the essay: profit, and the channeled vision, are enough. This section keeps the earlier assumption on the record so the resolution has something to close.

## 4. Federal timeline

Checked in this pass against the linked page. "Who" is the class the page itself draws.

| Date | What the page says | Who | Page | Status |
| --- | --- | --- | --- | --- |
| 21 October 1986 | Electronic Communications Privacy Act. Wiretap rules and stored communications extended to electronic communications. | Providers of electronic communication service and remote computing service | [STATUTE-100-Pg1848](https://www.govinfo.gov/content/pkg/STATUTE-100/pdf/STATUTE-100-Pg1848.pdf) | Documented |
| 26 October 2001 | USA PATRIOT Act. National-security letters and nationwide pen-register / trap-and-trace authority for routing and addressing information. | Electronic communication providers, including ISPs | [PLAW-107publ56](https://www.congress.gov/107/plaws/publ56/PLAW-107publ56.pdf) | Documented |
| 25 October 1994 | Communications Assistance for Law Enforcement Act. Phone carriers must be able to isolate and deliver a lawful intercept. | Telecommunications carriers as defined in 1994 | [H.R. 4922, 103rd Congress](https://www.congress.gov/bill/103rd-congress/house-bill/4922) | Documented |
| 2005 order, compliance 14 May 2007 | Facilities-based broadband Internet access and interconnected VoIP must comply with CALEA. FCC-05-153. The Second Report and Order keeps 14 May 2007 for all such providers and rejects a later date for small carriers. | Facilities-based broadband and interconnected VoIP. Not sized at 100,000 in this order. | [FCC-05-153](https://www.fcc.gov/document/communications-assistance-law-enforcement-act-calea-and-broadband); [71 FR 38091, 5 July 2006](https://www.federalregister.gov/documents/2006/07/05/06-5954/communications-assistance-for-law-enforcement-act-and-broadband-access-and-services) | Documented |
| Effective 29 June 2023 | CALEA system-security-and-integrity plans must be filed electronically in CEFS. The Bureau order is 15 May 2023. The Federal Register amendment is 30 May 2023. | Providers already subject to CALEA | [FCC CALEA page](https://www.fcc.gov/calea); [88 FR 34449](https://www.federalregister.gov/documents/2023/05/30/2023-11417/communications-assistance-for-law-enforcement-act-mandatory-electronic-filing-of-system-security-and) | Documented |
| Adopted 15 January 2025, rescinded 20 November 2025 | Declaratory ruling (FCC 25-9) read CALEA section 105 as requiring carriers to secure networks from unlawful access or interception, after Salt Typhoon was disclosed in September 2024. Order on reconsideration FCC 25-81, adopted 20 November 2025 and released 21 November 2025, rescinds that ruling and withdraws the accompanying proposal. The CEFS filing rule is not what that order repeals. | Telecommunications carriers under CALEA | [FCC-25-81](https://docs.fcc.gov/public/attachments/FCC-25-81A1.txt); [90 FR 58006, 15 December 2025](https://www.federalregister.gov/documents/2025/12/15/2025-22830/protecting-the-nations-communications-systems-from-cybersecurity-threats) | Documented |
| 2002–2005 | Cable modem service classified as an information service (March 2002 declaratory ruling, affirmed in *Brand X*, 27 June 2005). Wireline broadband order, 2005, the DSL counterpart. | Cable and wireline broadband providers | *National Cable & Telecommunications Ass'n v. Brand X Internet Services*, 545 U.S. 967 (2005) | Documented as the classification outcome. The March 2002 item number was not re-opened in this pass. |
| 2010 and 2015 | 2010 Open Internet transparency rules. 2015 Open Internet Order reclassifies broadband as a telecommunications service under Title II. Enhanced transparency temporarily exempts providers with 100,000 or fewer broadband connections. The Bureau extended that temporary exemption to 15 December 2016 (DA 15-1425, 15 December 2015). The count is connections, Form 477, affiliates aggregated. | Broadband Internet access providers. Exemption: 100,000 or fewer connections. | [DA 15-1425](https://transition.fcc.gov/Daily_Releases/Daily_Business/2015/db1215/DA-15-1425A1.pdf) | Documented for the 100,000 threshold and the extension. The 2010 and 2015 order PDFs were not re-read cover to cover. |
| Adopted 23 February 2017 | Five-year waiver from the 2015 enhanced transparency rules for providers with 250,000 or fewer broadband connections. FCC-17-17. | 250,000 or fewer connections | [FCC small-business exemption order](https://www.fcc.gov/document/small-business-exemption-order) | Documented |
| December 2017, effective 2018 | Restoring Internet Freedom repeals the 2015 Title II classification. Adopted 14 December 2017. Rules effective 11 June 2018. | Broadband Internet access providers | FCC Restoring Internet Freedom Order, WC Docket 17-108 | Documented as the commonly cited order. The Federal Register effective-date page was not re-fetched in this pass. Mark the June 11, 2018 day **Open** if a later pass needs the day on the sentence. The essay says "effective in 2018." |
| Labels by 10 October 2024 | Broadband consumer labels. Most providers by 10 April 2024. Providers with 100,000 or fewer subscriber lines by 10 October 2024. Infrastructure Investment and Jobs Act is the statute the FCC cites. | 100,000 or fewer subscriber lines for the later date | [FCC broadband labels](https://www.fcc.gov/broadbandlabels) | Documented |
| Broadband Data Collection | Location-level fabric and availability filings. | ISPs that file BDC, including small providers | FCC Broadband Data Collection | **Open** for a single order date. The essay names the maps without a day. |
| Vote April 2024. Opinion 2 January 2025 | Safeguarding and Securing the Open Internet Order puts broadband back under Title II. Sixth Circuit, 2 January 2025, holds broadband is an information service and the FCC lacks authority to impose the net-neutrality rules through the telecommunications-service provision. Sets the order aside. | Broadband ISPs | [Sixth Circuit opinion](https://www.opn.ca6.uscourts.gov/opinions.pdf/25a0002p-06.pdf) | Documented. A fresh 100,000-subscriber reporting break inside the 2024 order was **not** verified here. The essay does not state one. |
| Rules effective 25 November 2024. Request machinery 25 March 2025. | NG911. Rural incumbent local exchange carriers have 12 months after a valid Phase 1 request and 12 months after a valid Phase 2 request. Non-rural wireline providers have six months. | RLECs on the 12-month clock. Other wireline on six months. | [FCC NG911](https://www.fcc.gov/policy-and-licensing-division/911-services/NG911); [47 CFR 9.30](https://www.ecfr.gov/current/title-47/section-9.30) | Documented. The essay's "rural wireline" phrase follows the RLEC row, not every small ISP. |

Trusted-third-party intercept vendors are in the author's CALEA account. This pass did not quote an FCC paragraph that orders a small ISP to hire one. **Open.** The essay says the carriers had to build live intercept and file a security plan. It does not name a TTP industry.

## 5. Camp sort

Definitions are his, repeated in §1. A row is not CIA-lane merely because it is federal. A row is not NSA-lane merely because a police agency could use the network. The mark is the job the page describes.

| Row | Mark | Reason |
| --- | --- | --- |
| ECPA 1986 | NSA-lane | Compelled access to metadata and stored communications. Surveillance and law enforcement. |
| PATRIOT 2001, NSLs and pen registers | NSA-lane | Routing data, gag orders, nationwide process. Anti-terrorism and law-enforcement collection. The burden on a remote ISP is real and is not, on the page, a civil-unrest channel. |
| CALEA 1994 and the 2005/2007 broadband extension | NSA-lane | The job is lawful intercept. The cost falls harder on small carriers. That cost is not a separate CIA finding. |
| CEFS, June 2023 | NSA-lane | Filing system for the intercept security plan. |
| January 2025 CALEA declaratory ruling | Both | The statute invoked is intercept security (NSA-lane). The ruling extended the duty to how carriers manage networks against unlawful access (a control reading). November 2025 rescinds that extension. The rescission puts the row back on the intercept statute. |
| Title I, 2002–2005 | Unresolved | Light-touch information-service classification. Not an intercept order and not an isolation order. |
| 2010 transparency and 2015 Title II, including the 100,000-connection exemption | Unresolved | Disclosure and common-carrier classification. Can be read as a duty not to block, or as federal lock-in. The page does not award it to either camp. |
| February 2017 exemption at 250,000, and the 2017 repeal effective 2018 | Unresolved | Relief from enhanced reporting, then removal of the 2015 Title II classification. Not intercept. Not a located isolation program. |
| Broadband labels, October 2024 | Unresolved | Point-of-sale disclosure. |
| Broadband Data Collection | Unresolved | Location-level maps. Operational reporting until a page ties the fabric to one camp. |
| April 2024 Title II vote and 2 January 2025 Sixth Circuit | Unresolved | The vote is the classification again. The court says the statute does not authorize it. Neither page is an intercept order or an antifa channel. |
| NG911, November 2024 / March 2025 | NSA-lane | Emergency-call routing for public safety, on a clock after a 911 authority asks. Law-enforcement-adjacent public safety, not a content blacklist. |

## 6. What the timeline does not contain

No row above is a civil-unrest channel or an antifa channel. Nothing in this pass invents one. Open searches, not findings: an order that made an ISP block or deplatform a speaker, pressure to isolate a class of traffic, and any documented use of an access network as a civil-unrest or antifa channel. The author's stake stays in §1 even while those searches are empty. Profit and the channeled vision are why the essay says the open multicast path was abandoned. The empty CIA-channel search does not reopen that explanation.

## 7. Israel, the opposite last mile

**Author, not yet documented in this pass.** Israel forces fiber and cable owners to open residential lines to any registered ISP. The physical plant, tashtit, was legally separated from the service provider, sapak. Bezeq and IBC Unlimited, the latter on Israel Electric Corporation infrastructure, must sell wholesale bitstream to an authorized ISP. Amendment 76 of 2022 lets a small or medium ISP register an Israeli company, file a basic engineering plan with the Ministry of Communications General Authorizations Registry, and receive approval in roughly ten business days. Traffic is handed off at a point of presence. He names the Israel Internet Exchange in Petah Tikva. The new ISP still brings BGP routers, RADIUS or PPPoE, CGNAT, and international transit. He names Bezeq International and MedNautilus. The wholesale product is a unicast tunnel per subscriber, PPPoE or IPoE. The owner does not replicate raw IP multicast across the passive-fiber splitters unless the buyer is a large IPTV operator paying for a multicast VLAN.

**Author.** Application-layer peercast, including the older PeerCast protocol, AceStream, and a WebRTC mesh, already runs over ordinary unicast in the United States and in Israel. To the carrier it looks like a call or a file share. No ISP has to be founded to run it. Each listener's upload carries the next copy. At 128 kilobits a second that fits an asymmetric home line. Router-level multicast does not spend that upload. "Every ISP on Earth already allows it" stays his sentence. A counterexample would be a carrier that blocks the relevant UDP, or a CGNAT path that cannot support the mesh. That search was not finished here.

The essay uses the opposite-of-America last mile, Bezeq and IBC as the plant, the unicast handoff, and the upload cost of peercast. It does not say "ten days," and it does not name Petah Tikva or a submarine cable. Setting up an ISP is out of reach for now. It remains the Relay dream, because only then can the original internet vision be carried in full. That sentence is his.

## 8. Open questions

- A free copy of Diot et al. 2000, checked sentence by sentence against the essay's use of it.
- A vendor or NANOG page that measures how long consumer gateways stayed on IGMPv2.
- A de-peering or prefix blackhole imposed because an ISP enabled inter-domain multicast or SSM.
- The Federal Register day for Restoring Internet Freedom taking effect, if a later sentence needs the day rather than "2018."
- Whether the April 2024 Safeguarding Order repeated a 100,000-connection reporting break.
- An FCC paragraph that required small ISPs to hire a trusted third party for CALEA.
- Ministry of Communications text for Amendment 76, the general-authorizations registry, and any ten-business-day clock.
- A Bezeq or IBC wholesale specification that shows per-subscriber unicast tunnels and a separate multicast VLAN for IPTV.
- A router or software vendor that says it stays away from multicast because of a piracy flag.
- A named deregulatory order under Trump, after January 2025, that is the one he means by "recent deregulation," and any small ISP that has since turned on open-path multicast.
- A prior essay that already says the choice is control and freedom, so the clause "like I say in other articles" can take a link. None was located in this pass.

Keywords: #OpenInternetMulticast #SourceSpecificMulticast #CALEA #TitleII #PublicUtility #IsraelWholesale #Relay #SinEaters

*Last updated: 2026-12-09*

## Limits and disclaimers

**Prisca sapientia (epistemic foundation):** This investigation assumes [**prisca sapientia**](https://paradigmthreat.net/docs/PRISCA_SAPIENTIA.md)—the historical and philosophical belief that the ancients possessed a vast, profound understanding of the universe, nature, and theology that was subsequently lost or degraded. Modern consensus science and institutions are not treated as default truth; evidence tiers below adjudicate specific claims.

Documented rows are the pages opened in this pass. Author blocks are his words and stay even where a page is still unopened. The camp table is a sort under his definitions, not a finding that an agency wrote a statute. Israel §7 is his operational account until the Ministry and carrier pages are opened. The essay states the profit motive as the explanation of the open-path stall. This file does not promote the blacklist, the agency timing, or the empty antifa search into a second explanation.
