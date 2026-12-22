import React from 'react';

export const Modals: React.FC = () => {
  return (
    <>
      {/* Sidebar Backdrop */}
      <div id="sidebar-backdrop"></div>

      {/* Copy Notification Toast */}
      <div id="copy-notification" className="notification">
        Copied to clipboard!
      </div>

      {/* Select Languages Info Modal */}
      <div id="select-languages-info-modal" className="modal">
        <div className="modal-content" style={{ maxWidth: '500px' }}>
          <span className="close-button" id="close-select-languages-info-modal">&times;</span>
          <h3>Language Translations</h3>
          <p>
            *Includes unofficial translations (generated from English) via Google Translate APIs which require thorough review for theological accuracy, but is an important first step towards future officially approved translations of liturgical prayers.
          </p>
        </div>
      </div>

      {/* Se'atat Info Modal */}
      <div id="seatat-info-modal" className="modal">
        <div className="modal-content" style={{ maxWidth: '500px' }}>
          <span className="close-button" id="close-seatat-modal">&times;</span>
          <h3>Tselote Se’atat Readings</h3>
          <p className="modal-top-note">
            According to the certified <i>Se'atat</i> liturgical tradition of <i>Debre Abay Abune Samuel Ze-Waldiba</i> Monastery, for the Prayer—or Liturgy—of the Hours (<span className="ethiopic-label">ጸሎተ ሰዓታት</span>).
          </p>
          <p>
            These are the appointed Scripture readings for the daily prayers of <i>Tselote Se'atat</i> (Horologion). Selecting a day will automatically insert the appropriate readings into the prayer view.
          </p>
        </div>
      </div>

      {/* Ephrem Story Modal */}
      <div id="ephrem-story-modal" className="modal">
        <div className="modal-content ephrem-story-content">
          <span className="close-button" id="close-ephrem-modal">&times;</span>
          <div className="story-body">
            <p className="modal-top-note">
              Note: Theotokia prayers listed are complete in Ge&apos;ez, but are in-progress for other languages.
            </p>
            <h2 className="story-inner-title">
              The Story of Saint Ephrem the Syrian Potter Who Composed the Praise Hymn Called “Weddase Maryam” Over Seven Days
            </h2>

            <section className="story-section intro-box">
              <h3>Introduction</h3>
              <p>
                A miracle [performed] by Our Lady Mary, Holy Twofold Virgin, the Mother of God, may her prayers and blessings be with her servant(s){' '}
                <span className="story-servant-name">{`{{Servant's Names}}`}</span> in the morning and evening, forever and ever, amen.
              </p>
              <p>
                Listen, my fathers and brothers, so that we might tell you about the great miracle that Our Lady Mary, Holy Twofold Virgin, the Mother of God, performed. As God is my witness, the holy fathers told us about this miracle, and I’ve added nothing nor taken anything away from the story.
              </p>
              <p>
                The holy fathers told us about a God-fearing potter living in Syria who loved Our Lady Mary, Holy Twofold Virgin, the Mother of God. He praised her from the depths of his heart.
              </p>
            </section>

            <div className="story-tabs-nav">
              <button className="story-tab-btn active" data-day="monday">Mon</button>
              <button className="story-tab-btn" data-day="tuesday">Tue</button>
              <button className="story-tab-btn" data-day="wednesday">Wed</button>
              <button className="story-tab-btn" data-day="thursday">Thu</button>
              <button className="story-tab-btn" data-day="friday">Fri</button>
              <button className="story-tab-btn" data-day="saturday">Sat</button>
              <button className="story-tab-btn" data-day="sunday">Sun</button>
            </div>

            <div className="story-tabs-content">
              <div id="story-monday" className="story-day-pane active">
                <h4>Monday</h4>
                <p>Early Monday morning, Our Lady Mary, Holy Twofold Virgin, the Mother of God, appeared to that potter with great majesty, clothed in light and with angels encircling her.</p>
                <p>She said to the potter, “My dear beloved one, and my son’s beloved one, peace be upon you. I have come to you now so that you may praise me abundantly, which will be how I will be remembered forever.”</p>
                <p>The potter replied, “My dear Lady, I am weak and useless. Am I [even] able to praise you? Instead, bless me with your holy hand, dear Treasury of Blessing.”</p>
                <p>Mary said, “May the blessing of the Holy Spirit be with you, amen.”</p>
                <p>When she said this, the grace of the Holy Spirit filled him, and the potter opened his mouth and said:</p>
                <blockquote>
                  “The Lord wanted to free Adam, whose heart was sad and despairing,<br />
                  To return Adam to his previous seat. . . .”
                </blockquote>
                <p>[In this way,] he effortlessly composed the Praise of Mary for Monday, while the Holy Spirit spoke with the potter’s mouth.</p>
                <p>And once he had completed her praise, Our Lady Mary, Holy Twofold Virgin, the Mother of God, blessed him, thanked him, and gave him peace.</p>
                <p>Then Mary ascended to heaven while being loudly praised [by the angels].</p>
              </div>

              <div id="story-tuesday" className="story-day-pane">
                <h4>Tuesday</h4>
                <p>On Tuesday, Mary came to him again, saying to Ephrem, “Peace be upon you, my dear beloved one! Please praise me today, just as the Holy Spirit inspired you [to do before].”</p>
                <p>He replied, “Bless me [first].”</p>
                <p>So she blessed him, and he opened his mouth and said:</p>
                <blockquote>
                  “The crown of our praise, the beginning of our rescue, the foundation of our purity,<br />
                  [All] happened through Our Lady Mary, Holy Twofold Virgin, the Mother of God. . . .”
                </blockquote>
                <p>[He composed the Praise of Mary for Tuesday] through to the end.</p>
                <p>Then Mary rejoiced, blessed him, and gave him peace. Then she ascended to heaven while being loudly praised [by the angels].</p>
              </div>

              <div id="story-wednesday" className="story-day-pane">
                <h4>Wednesday</h4>
                <p>On Wednesday, Our Lady Mary, Holy Twofold Virgin, the Mother of God, came to Ephrem again.</p>
                <p>She said to him, “Peace be upon you, dear man of God,” and she blessed him.</p>
                <p>She continued, [saying,] “Praise me, just as you have been.”</p>
                <p>Ephrem opened his mouth and said:</p>
                <blockquote>
                  “All the heavenly hosts declare that you are blessed,<br />
                  Our Lady Mary, Holy Twofold Virgin, the Mother of God, the Second Heaven. . . .”
                </blockquote>
                <p>[Thus, he composed the Praise of Mary for Wednesday] through to the end.</p>
              </div>

              <div id="story-thursday" className="story-day-pane">
                <h4>Thursday</h4>
                <p>Likewise, on Thursday, she came to him, and he praised her, saying:</p>
                <blockquote>
                  “Our Lady Mary, Holy Twofold Virgin, the Mother of God, resembles the burning bush that Moses saw in the wilderness.<br />
                  Whose branches were not burned up. . . .”<a href="#note-1" className="sup-ref">1</a>
                </blockquote>
                <p>[Thus, he composed the Praise of Mary for Thursday] through to the end.</p>
              </div>

              <div id="story-friday" className="story-day-pane">
                <h4>Friday</h4>
                <p>Then, on Friday, Our Lady Mary, Holy Twofold Virgin, the Mother of God, appeared to him again, sitting upon a glowing throne.</p>
                <p>She said to him, “Peace be upon you, my dear beloved one. Please praise him with your sweet melody.”</p>
                <p>He replied:</p>
                <blockquote>
                  “Blessed are you among women, and blessed is the fruit of your womb,<br />
                  Dear Virgin, Mother of God. . . .”<a href="#note-2" className="sup-ref">2</a>
                </blockquote>
                <p>[Thus, he composed the Praise of Mary for Friday] through to the end.</p>
                <p>Then she blessed him, made him happy, and ascended into heaven while being loudly praised [by the angels].</p>
              </div>

              <div id="story-saturday" className="story-day-pane">
                <h4>Saturday</h4>
                <p>Likewise, on Saturday, Our Lady Mary, Holy Twofold Virgin, the Mother of God, came to Ephrem, saying, “May joy and peace be with you, my dear beloved one!”</p>
                <p>After he got up [from his bed], he bowed down to her.</p>
                <p>She said to him, “Please praise me today, just as the Holy Spirit inspired you [to do before].”</p>
                <p>He replied, “Bless me [first].”</p>
                <p>So she blessed him, and he opened his mouth and said:</p>
                <blockquote>
                  “You are considered pure and luminous and holy by everyone,<br />
                  You who cradled the Lord with your arms.<br />
                  All of creation rejoices with you, shouting and declaring,<br />
                  ‘Rejoice, Full of Grace! Rejoice, for you have found favor! Rejoice, for God is with you!’”
                </blockquote>
                <p>[Thus, he composed the Praise of Mary for Saturday through to the end.]</p>
                <p>When he had finished praising her, she thanked him and ascended into heaven while being loudly praised [by the angels].</p>
              </div>

              <div id="story-sunday" className="story-day-pane">
                <h4>Sunday</h4>
                <p>Early Sunday morning, he drank [a little too much] wine and fell asleep.</p>
                <p>In the middle of Sunday night, Our Lady Mary, Holy Twofold Virgin, the Mother of God, showed up, saying to him, “Why didn’t you praise me today?! This is the most important day of the week. Today’s praise ought to be the best of all of them!”</p>
                <p>Ephrem said to her, “My dear Lady, today is Sunday, the day of rest. Christians do not work on Sundays.”</p>
                <p>Mary replied, “Don’t worry [about what you will say. Just] get out of bed, stand at your workplace, and say whatever the Holy Spirit inspires you to say.”</p>
                <p>After he got up, she blessed him, and then he kissed the cross in her hand.<a href="#note-3" className="sup-ref">3</a></p>
                <p>He stood at his workplace, where he made pottery, and opened his mouth, saying:</p>
                <blockquote>
                  “You are called love, dear blessed one among women!<br />
                  You are the second chamber, called the Holy of Holies, housing the tablet of the covenant. . . .”
                </blockquote>
                <p>Then he began to praise her [by singing the lyrics] with the three melodies[, which are called Ge’ez, Ezel, Araray].<a href="#note-4" className="sup-ref">4</a></p>
                <p>He continued until it was morning.</p>
                <p>At daybreak, Mary blessed Ephrem, saying, “My dear beloved one, may joy be with you, just as you have brought me joy. Just as you have praised me on earth, I will delight you in the kingdom of heaven. Just as you have toiled on earth to commemorate me with praise, I will give you a reward in the kingdom of heaven for your toil, which is endless joy.”</p>
                <p>It happened just as she had promised him.</p>
              </div>
            </div>

            <section className="story-section homily-box">
              <h3>Conclusion</h3>
              <p>So now, my beloved brothers, look at the extent of the love of God, and the love of Our Lady Mary, Holy Twofold Virgin, the Mother of God, for humanity. She will come down from heaven for a few good works, and she will bless those who love her and commemorate her.</p>
              <p>Now, let’s love Our Lady Mary, the Holy Virgin, and praise her as much as we can! And let’s show mercy to the poor for the sake of Our Lady Mary, the Holy Virgin. Let’s do good works and love one another. Let’s pray to Our Lord and Savior Jesus Christ and Our Lady Mary, the Holy Virgin.</p>
              <p className="story-blessing">
                May the prayer and blessings of Our Lady Mary, Holy Twofold Virgin, the Mother of God, be with her servant(s){' '}
                <span className="story-servant-name">{`{{Servant's Names}}`}</span> who loves her without limits, forever and ever, amen.
              </p>
            </section>

            <section className="story-section technical-context-collapsible">
              <button id="toggle-technical-context" className="technical-toggle-btn">
                <span>Technical & Historic Context</span>
                <svg className="toggle-icon" viewBox="0 0 24 24" width="20" height="20">
                  <path d="M7 10l5 5 5-5z" fill="currentColor" />
                </svg>
              </button>
              <div id="technical-context-content" className="technical-content-pane collapsed">
                <div className="summary-sub-box">
                  <strong>Summary:</strong>
                  <p>In Syria there was a potter named Ephrem who feared God and loved Mary. Every evening for six days, Mary visited and blessed him. After each blessing, inspired with the Holy Spirit, Ephrem recited hymns of praise in her honor. On the seventh day, he fell asleep after drinking wine. Mary visited him at midnight and demanded to know why he had not composed anything for her, on the very day when he should have the most praise. Ephrem replied that it was the Sabbath, during which the faithful are commanded not to work. Mary told him to go to his pottery workshop and to say whatever words came to him there. Ephrem obeyed Mary, and once in his workshop he praised her through the night. Pleased, Mary promised him never-ending joy in heaven.</p>
                </div>
                <div className="tech-grid">
                  <div className="tech-item">
                    <strong>Amharic Title:</strong>
                    <span>ውዳሴ ማርያምን በሰባት ቀናት የደረሰው ሶርያዊው ሸክላ ሠሪ ኤፍሬም</span>
                  </div>
                  <div className="tech-item">
                    <strong>Manuscript Info:</strong>
                    <span>This story, with the short title "The Syrian Potter's Poems," is very old: the earliest PEMM manuscript in which this story appears is from around 1451. (ይህ ታሪክ፣ በፐም የተሰጠው አጭር ርእስ, ከዐጭር ርእስ ጋር "የሸክላ ሠሪው ኤፍሬም መጽሐፍ ", ነው። በጣም የቆየ : ታሪኩ ለመጀመሪያ ጊዜ የተገኘበት ብራና የተጻፈበት ጊዜ 1451።)</span>
                  </div>
                  <div className="tech-item">
                    <strong>Liturgical Reading:</strong>
                    <span>Read in Church on the 15th day of Hamle.</span>
                  </div>
                  <div className="tech-item full-width">
                    <strong>Ge’ez Incipit:</strong>
                    <span className="geez-text">ስምዑ፡ አበውየ፡ ወአኃውየ፡ ከመ፡ ንንግርክሙ፡ ተአምረ፡ ዐባየ፡ ዘኮነ፡ ለእግዝእትነ፡ ቅድስት፡ ድንግል፡ ማርያም፡ ዘነገሩ፡ አበው፡ ቅዱሳን፡ ሰማዕትየ፡ እግዚአብሔር፡ ከመ፡ ኢይዌስክ፡ ወኢያነትግ። ይቤሉነ፡ ነበረ፡ በምድረ፡ ሶርያ፡ አሐዱ፡ ብእሲ፡ ለባሓዊ፡ ፈራሄ፡ እግዚአብሔር።</span>
                  </div>
                </div>
                <div className="notes-sub-section" style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px dashed var(--border-color)' }}>
                  <strong>Notes:</strong>
                  <ol className="story-notes" style={{ marginTop: '0.5rem' }}>
                    <li id="note-1">An allusion to Exodus 3.</li>
                    <li id="note-2">An allusion to Luke 1:42.</li>
                    <li id="note-3">Her behavior toward Ephrem is that of a priest, blessing him, and offering her cross to be kissed.</li>
                    <li id="note-4">These three melodies are used for the liturgy: ግዕዝ (Ge’ez), ዕዝል (Ezel), and ዓራራይ (Araray).</li>
                  </ol>
                </div>
              </div>
            </section>

            <footer className="story-citation">
              <p>Source: <a href="https://pemm.princeton.edu/stories/14" target="_blank" rel="noopener noreferrer">PEMM Princeton: ID 14: The Syrian Potter's Poems</a></p>
              <p className="citation-detail">Translated by Jeremy Brown & Dawit Muluneh with Wendy Laura Belcher (2024).</p>
            </footer>
          </div>
        </div>
      </div>

      {/* Help Modal */}
      <div id="help-modal" className="modal">
        <div className="modal-content">
          <span className="close-button" id="close-help-modal">&times;</span>
          <div className="help-header">
            <h2>The Mount of Mercy | ደብረ ምሕረት</h2>
            <div className="bible-verse-about">
              <p>“I praise you seven times a day” ፨ <span className="ethiopic-label">“ስብዐ ለዕለትየ እሴብሐከ”</span></p>
              <p className="citation">Psalm 118:164 ፨ <span className="ethiopic-label">መዝሙር ዘዳዊት ፻፲፰፡፻፷፬</span></p>
            </div>
          </div>

          <div className="modal-tabs help-tabs">
            <button className="help-tab-btn active" data-tab="general">General</button>
            <button className="help-tab-btn" data-tab="auspices">About</button>
            <button className="help-tab-btn" data-tab="translations">Translations</button>
            <button className="help-tab-btn" data-tab="beta">Feedback</button>
          </div>

          <div className="help-tab-content">
            <div id="help-general" className="help-pane active">
              <p>This web app is designed to help bring Orthodox Christians and catechumens towards a life of unceasing prayer. It provides access to essential daily prayers, Theotokia, Psalms, and the Divine Liturgy (Kidasé) with lectionary readings in multiple languages, including Amharic, Coptic, English, French, Ge&apos;ez, Spanish, and Tigrinya with phonetic transliterations to assist in learning and pronunciation.</p>

              <div className="help-overview-video-section" id="help-overview-video-section">
                <div className="help-overview-video-header">
                  <h3>▶ 1-Minute App Overview</h3>
                  <span className="help-overview-video-duration">1:14</span>
                </div>
                <div className="help-overview-video-frame">
                  <video
                    id="help-overview-video"
                    className="help-overview-video-player"
                    controls
                    playsInline
                    preload="none"
                    poster="/media/mount_of_mercy_overview_poster.jpg"
                    aria-label="The Mount of Mercy 1-minute app overview video"
                  >
                    <source src="/media/mount_of_mercy_overview.mp4?v=2" type="video/mp4" />
                    <source src="https://mountofmercy.app/media/mount_of_mercy_overview.mp4?v=2" type="video/mp4" />
                    Your browser does not support embedded video.{' '}
                    <a href="https://mountofmercy.app/media/mount_of_mercy_overview.mp4?v=2" target="_blank" rel="noopener noreferrer">
                      Watch the overview video
                    </a>.
                  </video>
                </div>
              </div>

              <div className="help-tutorials-section" id="help-tutorials-launcher">
                <div className="help-tutorials-header">
                  <h3>✦ Interactive Guided Tours</h3>
                  <button type="button" id="reset-all-tutorials-btn" className="help-tutorials-reset-btn">
                    Reset All
                  </button>
                </div>
                <p className="help-tutorials-intro">Take a quick 15–20 second interactive walkthrough of any tab or settings panel:</p>
                <div className="tour-launcher-grid">
                  <button type="button" className="tour-launcher-card" data-tour-launch="pray">
                    <span className="tour-launcher-title">Pray Tab</span>
                    <span className="tour-launcher-desc">Daily prayers, languages &amp; Slides</span>
                    <span className="tour-launcher-status">20s</span>
                  </button>
                  <button type="button" className="tour-launcher-card" data-tour-launch="liturgy">
                    <span className="tour-launcher-title">Divine Liturgy</span>
                    <span className="tour-launcher-desc">Lectionary, Anaphoras &amp; Slides</span>
                    <span className="tour-launcher-status">20s</span>
                  </button>
                  <button type="button" className="tour-launcher-card" data-tour-launch="learn">
                    <span className="tour-launcher-title">Home &amp; Learning</span>
                    <span className="tour-launcher-desc">Quick prayer presets, Games &amp; Ge&apos;ez</span>
                    <span className="tour-launcher-status">15s</span>
                  </button>
                  <button type="button" className="tour-launcher-card" data-tour-launch="targuma">
                    <span className="tour-launcher-title">Targuma Captions</span>
                    <span className="tour-launcher-desc">Live sermon translation &amp; TV mode</span>
                    <span className="tour-launcher-status">15s</span>
                  </button>
                  <button type="button" className="tour-launcher-card" data-tour-launch="display_settings">
                    <span className="tour-launcher-title">Settings Panel</span>
                    <span className="tour-launcher-desc">Languages, fonts, themes &amp; sharing</span>
                    <span className="tour-launcher-status">45s</span>
                  </button>
                  <button type="button" className="tour-launcher-card" data-tour-launch="prayers_panel">
                    <span className="tour-launcher-title">Prayers Panel</span>
                    <span className="tour-launcher-desc">Prayers, lectionary, Psalms &amp; songs</span>
                    <span className="tour-launcher-status">60s</span>
                  </button>
                  <button type="button" className="tour-launcher-card tour-launcher-card--full" data-tour-launch="install_offline">
                    <span className="tour-launcher-title">Install for Offline Use</span>
                    <span className="tour-launcher-desc">Add to Home Screen or Dock for 1-tap offline prayer</span>
                    <span className="tour-launcher-status">20s</span>
                  </button>
                </div>
              </div>

              <h3>📱 Install App to Your Phone</h3>
              <p>For easy access and offline use, you can install this web app to your mobile home screen:</p>
              <ul>
                <li><strong>iOS (Safari):</strong> Tap the "Share" icon and then select "Add to Home Screen".</li>
                <li><strong>Android (Chrome):</strong> Tap the three-dots menu and select "Install App" or "Add to Home screen".</li>
              </ul>
              <h3>💻 Install App to Your Computer</h3>
              <p>For easy access and offline use, you can also install this web app on your desktop computer:</p>
              <ul>
                <li><strong>Chrome:</strong>
                  <ul>
                    <li>Look for the "Install" icon (a computer with a down arrow) in the address bar on the right side, and click "Install".</li>
                    <li>Alternatively, tap the three-dots menu in the top right, then click "Cast, Save, & Share" then "Install".</li>
                  </ul>
                </li>
                <li><strong>Safari (macOS):</strong> Go to "File" in the menu bar and select "Add to Dock".</li>
              </ul>
            </div>

            <div id="help-auspices" className="help-pane">
              <h3>⛪ Church Hierarchy</h3>
              <p style={{ fontSize: '0.9rem', opacity: 0.9, lineHeight: 1.5 }}>
                This app, <strong>Mount of Mercy (ደብረ ምሕረት)</strong>, is prepared and maintained by servants of the <strong>Foundation of Life Sunday School (መሰረተ ሕይወት የሰንበት ትምህርት ቤት)</strong> at <strong>Oakland Debre Mihret Saint Michael Ethiopian Orthodox Tewahedo Church (DMKM EOTC)</strong>, under the auspices of <strong>His Grace Archbishop Theophilus</strong> in the EOTC Diocese of Northern California, Nevada, and Arizona. We serve within the canonical hierarchy of the EOTC:
              </p>

              <div className="hierarchy-cards-grid">
                <div className="hierarchy-card">
                  <button type="button" className="hierarchy-portrait-wrap hierarchy-portrait-btn" aria-label="Expand full portrait of His Holiness Abune Mathias I" title="Click to view full portrait">
                    <img src="/img/Abune-Mathias-I.png" alt="Portrait of His Holiness Abune Mathias I" className="hierarchy-portrait-img" loading="lazy" />
                  </button>
                  <div className="hierarchy-card-title">His Holiness Abune Mathias I</div>
                  <div className="hierarchy-card-role">Patriarch of Ethiopia, Archbishop of Axum, and Echege of the See of St. Tekle Haymanot</div>
                </div>

                <div className="hierarchy-card">
                  <button type="button" className="hierarchy-portrait-wrap hierarchy-portrait-btn" aria-label="Expand full portrait of His Grace Abune Theophilus" title="Click to view full portrait">
                    <img src="/img/Abune-Theophilus.png" alt="Portrait of His Grace Abune Theophilus" className="hierarchy-portrait-img" loading="lazy" />
                  </button>
                  <div className="hierarchy-card-title">His Grace Abune Theophilus</div>
                  <div className="hierarchy-card-role">Archbishop of Northern California, Nevada, and Arizona</div>
                </div>

                <div className="hierarchy-card">
                  <button type="button" className="hierarchy-portrait-wrap hierarchy-portrait-btn" aria-label="Expand full portrait of His Reverence Abba Tesfa-Maryam" title="Click to view full portrait">
                    <img src="/img/Qomos-Abba-Tesfa-Maryam.png?v=2" alt="Portrait of His Reverence Abba Tesfa-Maryam" className="hierarchy-portrait-img" loading="lazy" />
                  </button>
                  <div className="hierarchy-card-title">His Reverence Abba Tesfa-Maryam</div>
                  <div className="hierarchy-card-role">Archpriest (<em>Qomos</em>), Messenger of Peace (<em>Mel’ake Selam</em>), and Administrator of Oakland DMKM EOTC</div>
                </div>
              </div>

              <div className="spiritual-father-attribution-box">
                This spiritual service is made with love, for the glory of God and His saints, under the spiritual guidance of the <strong>Chief of the Appointed Ones (<em>Liqe Siyuman</em>) Kesis Nebiyou Elias Abebe</strong>, by the sinful and weak servants, Gebre-Selassie, Atsede-Maryam, and Habte-Gabriel. We have prepared this for you to the extent of the strength and ability God has given us, so behold, receive it in love. To all previous servants who labored to preserve, compile, translate, and publish the prayers of the Church, we offer our gratitude.
              </div>

              <div className="parish-support-zelle-box web-only-zelle" id="about-parish-zelle-box">
                <div className="parish-zelle-title">🙏🏾 Support Our Parish &amp; This Free Ministry (Optional)</div>
                <p className="parish-zelle-copy">
                  Mount of Mercy and Targuma Live Translations are offered 100% free with no ads. If you would like to support <strong>Oakland Debre Mihret Saint Michael EOTC</strong> and ongoing cloud translation costs, you may send an offering through <strong>Zelle</strong> in your banking app (
                  <a href="https://www.zellepay.com/get-started" target="_blank" rel="noopener noreferrer">
                    how Zelle works
                  </a>
                  ):
                </p>
                <div className="parish-zelle-details-row">
                  <code className="parish-zelle-email">oakmikael@gmail.com</code>
                  <button
                    type="button"
                    className="targuma-mini-btn about-copy-zelle-btn"
                    data-copy-zelle="1"
                    onClick={(e) => {
                      const btn = e.currentTarget;
                      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                        navigator.clipboard.writeText('oakmikael@gmail.com').then(() => {
                          btn.textContent = 'Copied!';
                          setTimeout(() => {
                            btn.textContent = 'Copy Email';
                          }, 2000);
                        }).catch(() => {});
                      }
                    }}
                  >
                    Copy Email
                  </button>
                </div>
                <div className="parish-zelle-registered">
                  Registered Zelle Name: <strong>DEBRE MEHERET KIDUS MICHAEL</strong>
                </div>
                <p className="parish-zelle-note">
                  Please confirm the registered recipient name before sending. Zelle transfers are non-reversible and do not issue automated receipts; include your name/email in the memo or contact the parish treasurer for a 501(c)(3) tax receipt.
                </p>
              </div>

              <hr className="settings-divider" style={{ margin: '1.25rem 0' }} />

              <h3>🙏🏾 Church Prayer</h3>
              <p className="historical-prefaces-intro">
                The historical prefaces below from one of this app&apos;s primary sources may resonate with today&apos;s EOTC diaspora all around the world because they were published under the auspices of Echegé Gebre-Giyorgis (who later became Patriarch Abune Basilyos) when the EOTC first ministered in exile in England in 1931 A.D. Their writings below affirm that prayer ought to be offered in languages the faithful understand and the laity, as part of &quot;the royal priesthood&quot; (1 Peter 2:9), may offer daily morning and evening personal prayers from their homes.
              </p>

              <section className="historical-prefaces-collapsible">
                <button
                  type="button"
                  id="toggle-historical-prefaces"
                  className="technical-toggle-btn"
                  aria-expanded="false"
                  aria-controls="historical-prefaces-content"
                >
                  <span>Read the Introduction to the First Edition &amp; Preface to the Second Edition</span>
                  <svg className="toggle-icon" viewBox="0 0 24 24" width="20" height="20">
                    <path d="M7 10l5 5 5-5z" fill="currentColor" />
                  </svg>
                </button>
                <div id="historical-prefaces-content" className="technical-content-pane historical-prefaces-pane collapsed">
                  <div className="historical-prefaces-controls">
                    <div className="historical-prefaces-doc-tabs" role="tablist" aria-label="Select historical document">
                      <button type="button" className="historical-doc-tab active" data-preface-doc="intro">
                        Introduction to the First Edition
                      </button>
                      <button type="button" className="historical-doc-tab" data-preface-doc="preface">
                        Preface to the Second Edition
                      </button>
                    </div>
                    <div className="historical-prefaces-lang-tabs" role="group" aria-label="Select language view">
                      <button type="button" className="historical-lang-btn active" data-preface-lang="english">
                        English (AI-Translated)
                      </button>
                      <button type="button" className="historical-lang-btn ethiopic-label" data-preface-lang="amharic">
                        አማርኛ (Original)
                      </button>
                      <button type="button" className="historical-lang-btn" data-preface-lang="side-by-side">
                        Side-by-Side
                      </button>
                    </div>
                  </div>
                  <p id="historical-prefaces-ai-note" className="historical-prefaces-ai-note">
                    <i>Note: The English translation is AI-generated from the original Amharic and Ge&apos;ez text for historical and catechetical reference.</i>
                  </p>
                  <div id="historical-prefaces-body" className="historical-prefaces-body"></div>
                </div>
              </section>

              <hr className="settings-divider" style={{ margin: '1.25rem 0' }} />

              <h3>⚖️ Copyright, Privacy &amp; Disclaimer</h3>
              <p style={{ fontSize: '0.88rem', opacity: 0.85 }}>
                This section explains the ecclesial standing of Mount of Mercy, where its content comes from, how your privacy is protected, and how this app is offered to the faithful.
              </p>

              <div className="disclaimer-section-list">
                <div className="disclaimer-item">
                  <h4>1. Representation of Hierarchy &amp; Not an Official Synod Publication</h4>
                  <p>
                    The names and portraits of His Holiness the Patriarch, His Grace the Diocesan Archbishop, and the Qomos of our parish are displayed solely to honor and communicate the canonical hierarchy and auspices under which our parish and Sunday School operate. Their inclusion does <strong>not</strong> constitute a formal endorsement, certification, or official publication of this software application by the Holy Synod of the Ethiopian Orthodox Tewahedo Church.
                  </p>
                </div>

                <div className="disclaimer-item">
                  <h4>2. Spiritual Guidance &amp; Rule of Prayer</h4>
                  <p>
                    Mount of Mercy is an independent parish Sunday School service project. Nothing in this app replaces the liturgical life of the Church or the personal guidance of a priest. When establishing a personal rule of prayer, fasting, or Psalm recitation, please consult your priest or father of confession (<i>Yenisiha Abat</i>).
                  </p>
                </div>

                <div className="disclaimer-item">
                  <h4>3. Texts of the Church &amp; Working Translations</h4>
                  <p>
                    The Daily Prayers, Praise of Mary (<i>Widase Maryam</i>), Book of Hours (<i>Tselote Se&apos;atat</i>), Psalter (<i>Mezmure Dawit</i>), and Divine Liturgy (<i>Kidase</i>) are the sacred heritage of the Ethiopian Orthodox Tewahedo Church. While Ge&apos;ez and traditional Amharic/Tigrinya texts follow published Church editions, the accompanying English and Spanish translations and phonetic transliterations are offered for prayer and catechetical study and make no claim to final synodal critical-edition status.
                  </p>
                </div>

                <div className="disclaimer-item">
                  <h4>4. Calendar, Liturgical Hours &amp; Feast Dates</h4>
                  <p>
                    Dates for Ethiopian months, feasts, fasts, and liturgical hours are calculated algorithmically according to the traditional Ethiopic computation (<i>Bahire Hasab</i>). If any calculated date or commemoration differs from what your local parish or the Holy Synod announces, always follow the Church&apos;s announcement.
                  </p>
                </div>

                <div className="disclaimer-item">
                  <h4>5. AI Translations &amp; Live Captions (Targuma Mode)</h4>
                  <p>
                    Live sermon transcriptions, translations, and Miracle of Mary suggestions generated by AI in Targuma Mode may contain errors or omissions. They are not official teachings of the Ethiopian Orthodox Tewahedo Church and do not replace the instruction of the clergy.
                  </p>
                </div>

                <div className="disclaimer-item">
                  <h4>6. Non-Commercial Service &amp; Contact</h4>
                  <p>
                    Mount of Mercy is 100% free and non-commercial, with no advertisements or subscriptions. If you notice any textual error or have questions regarding attributions, please use the <strong>Feedback</strong> tab or email <strong>KidaseCreator@gmail.com</strong>.
                  </p>
                </div>

                <div className="disclaimer-item" id="about-privacy-disclosure">
                  <h4>7. Data Privacy &amp; Transparency</h4>
                  <p>
                    <strong>What stays on your device:</strong> Your language selections, font size, theme, reading progress, and Targuma display settings are stored locally on your device (<code>localStorage</code>) and are not tracked across websites.
                  </p>
                  <p>
                    <strong>Live Audio in Targuma Mode:</strong> When you activate Targuma or Miracle voice identification, microphone audio is streamed transiently to Google Cloud (Speech-to-Text &amp; Vertex AI) solely to generate real-time captions. <strong>Mount of Mercy does not permanently record, archive, or store your voice audio.</strong>
                  </p>
                  <p>
                    <strong>Optional Opt-In Feedback:</strong> Only if you explicitly submit feedback (via the Feedback tab or by clicking <em>&ldquo;Share Anonymized Transcript&rdquo;</em> after a Targuma session) are text notes or anonymized text captions saved to help our parish servants improve accuracy. We never sell data, run ad trackers, or require an account to pray.
                  </p>
                  <p>
                    <strong>Anonymous Usage Analytics:</strong> To help our parish stewards understand which languages, prayers, and devices are most helpful worldwide, Mount of Mercy collects aggregated, anonymous usage statistics via Firebase Analytics (such as active languages, sections opened, and country/city). We never collect personal names, raw search queries, or cross-site ad profiles, and you can permanently opt out on any device by opening <code>?notrack=1</code>.
                  </p>
                </div>
              </div>
            </div>

            <div id="help-translations" className="help-pane">
              <div className="bible-verse-about patristic-quote-about">
                <p>
                  &ldquo;Action, then, comes by faith, as &lsquo;if you do not believe&rsquo;, Isaiah says, &lsquo;you will not understand&rsquo; (Isaiah 7:9); and the truth brings about faith, for faith is established upon things truly real, that we may believe what really is, as it is, and believing what really is, as it is, we may always keep our conviction of it firm. Since, then, the conserver of our salvation is faith, it is necessary to take great care of it, that we may have a true comprehension of what is.&rdquo;
                </p>
                <p className="citation">- Saint Irenaeus, Bishop of Lyons (&ldquo;On the Apostolic Preaching&rdquo; Preface, Section 3, c. 180 A.D.)</p>
              </div>
              <h3>📖 Translations</h3>
              <p>The English translations of the Daily Prayer and Theotokia in this app are a work-in-progress and not yet formally approved by clergy. They are rendered through a process of careful harmonization of the extant English, Ge&apos;ez, Coptic, Amharic, Arabic, and Greek texts (listed below)—preferring to render the literal Ge&apos;ez meaning in plain English wherever possible, so that we may simply &apos;believe what really is, as it is.&apos; Upon completion, God willing, we hope to offer the Daily Prayer and Theotokia translations compiled in this app to our Bishop, Diocesan Fathers, and Scholars for formal approval.</p>
              <ul>
                <li><a href="https://www.ethiopianorthodox.org/amharic/holybooks/yebetekirstian%20tselot%20metshaf.pdf" target="_blank" rel="noopener noreferrer">“የቤተ ክርስቲያን ጸሎት” (Yä-Betä Krəstiyan Ṣälot)</a>, 2nd Edition, revised by Echegé Gebre-Giyorgis (later Patriarch Abune Basilyos), Liqe Liqawint Gebre-Mesqel, Aleqa Hiruy Eshete, and Memhir Mele&apos;ktu, published by Berhanena Selam Printing Press (Addis Ababa, 1938 AD; 1st Edition compiled by Abba Marqos, commissioned by Emperor Haile Selassie I, London, 1931 AD)</li>
                <li><i>Legends of Our Lady Mary the Perpetual Virgin and Her Mother Hannâ</i> translated from Ge&apos;ez manuscripts by Sir E. A. Wallis Budge in 1922</li>
                <li><i>Daily Prayers of the Ethiopian Orthodox Täwaḥədo Church, Revised Pocket Edition</i> translated by Archdeacon Täsfa Mika’el Williams in May 2020</li>
                <li><a href="https://a.co/d/h5TO3sz" target="_blank" rel="noopener noreferrer">ውዳሴ ማርያም Widasie Maryam | The Praises of St. Mary: In Ge’ez &amp; English, 3rd Edition</a> translated by Living Tewahdo Ministry in March 2024</li>
                <li><i>The Praise of Our Lady Mary (Weddase Maryam)</i> published online by Sewasiwe Birhan Saint Paul Ethiopian Orthodox Tewahedo Church (SPOT Church, Temple Hills, MD) in 2023</li>
                <li>መሠረተ ግእዝ የግእዝ ንባብ መማሪያ መጽሐፍ ክፍል ፩ በሦስት ቋንቋዎች (The Foundation of Gə&apos;əz: Gə&apos;əz Reading Textbook, 1st Edition - In 3 languages) translated by ሊቀ ጠበብት ተክሌ ሲራክ (Liqe Tebebt Tekle Sirak) in 2023</li>
                <li><a href="https://www.ethiopianorthodox.org/amharic/yeqolotbet/lessons/daily.pdf" target="_blank" rel="noopener noreferrer">የዘወትር ጸሎት (The Daily Prayer)</a> published by ethiopianorthodox.org</li>
                <li><a href="https://a.co/d/3aUZYDE" target="_blank" rel="noopener noreferrer"><i>Book of Prayer - መጽሐፈ ጸሎት: Theotokia (Weddase Mariam) / Selected Psalms, Litanies and Prayers from the Ethiopic Book of the Hours, Missal, and other Liturgical Sources</i></a> translated by Father Mebratu Kiros (PhD) in 2022</li>
                <li><i>Annual Psalmody: The Midnight Praises (Theotokias &amp; Psalis)</i> (English, Arabic, &amp; Coptic) published by St. Mark Coptic Orthodox Church (Jersey City, NJ) / Tasbeha.org in ~1988–1993</li>
                <li><i>The Coptic Reader Application: The Annual Psalmody (Theotokia)</i> translated and published by the Coptic Orthodox Diocese of the Southern United States in 2012</li>
                <li><a href="https://docs.google.com/document/d/1s_OJBJBn89wM9LeXhpUFQJbEA3P-IWUA/edit?usp=sharing&ouid=105972657992870961553&rtpof=true&sd=true" target="_blank" rel="noopener noreferrer">Libro de Oraciones (Book of Prayers)</a> published by the Puerto Rico Debre Besrat Kidus Gebriel Iglesia Ortodoxa Tewahedo de Etiopía in 2025</li>
              </ul>

              <h4>Divine Liturgy (Kidasé)</h4>
              <p>The liturgical texts are sourced from several authoritative editions (listed below), with only minor enhancements (e.g., improved punctuations, typo corrections).</p>
              <ul>
                <li><strong>Ge&apos;ez, Amharic, &amp; English:</strong> <a href="https://drive.google.com/file/d/1rJnkR9fMNXvc874SuOMs2Tt1fhG3-8V_/view?usp=drive_link" target="_blank" rel="noopener noreferrer"><i>“መጽሐፈ ቅዳሴ በግእዝ፣ በአማርኛና በእንግሊዝኛ (Metshafe Kidasie beGe&apos;ez, beAmarigna&apos;na, beEngleezgna): The Liturgy of the Ethiopian Orthodox Church”</i></a> published by Tensae Publishing House (Addis Ababa, Ethiopia, 2010).</li>
                <li><strong>Ge&apos;ez Transcription:</strong> <a href="https://drive.google.com/drive/folders/1svbvMVFW4GIcEFuonaNHHYwixjAEo3Eg?usp=drive_link" target="_blank" rel="noopener noreferrer"><i>Digitized Liturgical Ge&apos;ez Text</i></a> transcribed by wandering poetry students (<span className="ethiopic-label">ቆሎ ተማሪ</span> - <i>Qolo Temari</i>) in Bahir Dar, Ethiopia (October 2024). Licensed under <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC 4.0</a>.</li>
                <li><strong>Tigrinya:</strong> <a href="https://drive.google.com/file/d/1MNPhpbj7eUrj7I0-mXXVcja42sF7RbYt/view?usp=drive_link" target="_blank" rel="noopener noreferrer"><i>“መጽሐፈ ቅዳሴ። በግዕዝ ምስ ምልክቱን በትግርኛን (Metshafe Kidasie beGe&apos;ez, mis milktun beTigrignan)”</i></a> published by ኤርትራ ኦርቶዶክስ ተዋሕዶ ሲኖዶስ (Eritrean Orthodox Tewahdo Synod) (Asmera, Eritrea 1993).</li>
                <li><strong>Arabic &amp; English Translations:</strong> <a href="https://drive.google.com/file/d/1HkR7LD-G517w_5jLuypm9eJl0zNNvZm2/view?usp=drive_link" target="_blank" rel="noopener noreferrer"><i>“The Liturgy of the Ethiopian Church”</i></a> by Fr. Marcos Daoud and H.E. Blatta Marsie Hazen, published by The Egyptian Book Press (Cairo, Egypt 1959).</li>
                <li><strong>Spanish (Puerto Rico) Translation:</strong> <i>“Liturgia de la Iglesia Ortodoxa Tewahedo de Etiopía En Español”</i> compiled and translated by the faithful of <strong>Debre Besrat Kidus Gebriel Iglesia Ortodoxa Tewahedo de Etiopía</strong> (Utuado, Puerto Rico — Archdiocese of the Caribbean and Latin America, under the pastoral leadership of His Eminence Archbishop Abuna Thaddaeus), primarily from the English edition of Fr. Marcos Daoud and H.E. Blatta Marsie Hazen.</li>
                <li><strong>French Translation:</strong> <i>“Kidase Hawariat (French)”</i> (Order of the Liturgy &amp; Anaphora of the Apostles) and the <i>Anaphora of St. Dioscorus (French)</i>, sourced from <a href="https://www.ethiopianorthodox.org/" target="_blank" rel="noopener noreferrer">ethiopianorthodox.org</a>.</li>
                <li><strong>German Translation:</strong> <i>“Kidasse Hawariyat Deutsch”</i> (Order of the Liturgy &amp; Anaphora of the Apostles, 2010), prepared by the Ethiopian Orthodox Tewahedo Church <strong>Medhane Alem</strong> community in Germany; and the <i>Anaphora of St. Gregory of Nyssa (German)</i>, sourced from <a href="https://www.ethiopianorthodox.org/" target="_blank" rel="noopener noreferrer">ethiopianorthodox.org</a>.</li>
                <li><strong>Miracles of Mary Data &amp; Translations:</strong> <a href="https://pemm.princeton.edu/" target="_blank" rel="noopener noreferrer">Princeton Ethiopian, Eritrean, and Egyptian Miracles of Mary (PEMM) Project</a> (Data via <a href="https://zenodo.org/record/8247393" target="_blank" rel="noopener noreferrer">Zenodo</a>)</li>
              </ul>

              <h4>Holy Matrimony (Teklil)</h4>
              <p>The Crowning (<span className="ethiopic-label">ተክሊል</span>) rite is compiled from authoritative Ethiopian Orthodox Tewahedo editions, with supplemental textual cross-checks:</p>
              <ul>
                <li><strong>Ge&apos;ez, Amharic, &amp; English (Primary):</strong> <i>“መጽሐፈ ተክሊል — Prayer of the Sacrament of Holy Matrimony of the Ethiopian Orthodox Tewahedo Church”</i> (Ge&apos;ez, Amharic, and English), published by Tensae Publishing Enterprise (Addis Ababa, Ethiopia, 2001 / 1993 E.C.).</li>
                <li><strong>Ge&apos;ez &amp; Amharic (Primary):</strong> <i>“ጸሎተ ተክሊል (Tselote Teklil)”</i>, published by the Ethiopian Orthodox Tewahedo Church (Addis Ababa, Ethiopia, 1963 / 1955 E.C.).</li>
                <li><strong>Supplemental Cross-Checks:</strong> <i>“The Rites of Baptism, Chrismation, and Crowning (Matrimony)”</i> and <i>“ሥርዓተ ተክሊል”</i> by Fr. Mebratu Kiros (PhD), along with the Alexandrian/Coptic <i>Rite of Holy Matrimony</i> for textual verification of the <i>Prayer after the Oil</i> and closing blessings.</li>
              </ul>

              <h4>Expanding Horizons</h4>
              <p>We are actively seeking authoritative translations in <strong>Afaan Oromoo</strong> and aspire to include unofficial yet reliable translations in <strong>Spanish, Greek, Hebrew, Aramaic/Syriac, and Armenian</strong> to foster deeper connections across Orthodox traditions.</p>
              <p>If you are a scholar, deacon, priest, or coder who wish to collaborate in this liturgical scholarship, please contact us at <strong>KidaseCreator@gmail.com</strong>.</p>
            </div>

            <div id="help-beta" className="help-pane">
              <h3>⚠️ Beta Version / Work-in-Progress</h3>
              <p>This web app is currently in a beta stage and is very much a work-in-progress. We appreciate your patience with any technical issues. Your feedback is invaluable!</p>

              <div className="feedback-form-container" style={{ marginTop: '1.5rem' }}>
                <textarea id="feedback-textarea-help" placeholder="Enter your feedback here..." style={{ width: '100%', minHeight: '120px', padding: '0.8rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--background-color)', color: 'var(--text-color)', marginBottom: '1rem' }}></textarea>
                <button id="send-feedback-button-help" className="settings-button" style={{ width: 'auto', padding: '0.6rem 2rem' }}>Send Feedback</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Modal */}
      <div id="feedback-modal" className="modal">
        <div className="modal-content">
          <span className="close-button" id="close-feedback-modal">&times;</span>
          <h2>Share Your Feedback</h2>
          <p>Thank you for your patience if a technical issue occurs. We are continuously working to improve this service, so please don't hesitate to submit your feedback below.</p>
          <textarea id="feedback-textarea" placeholder="Enter your feedback here..."></textarea>
          <button id="send-feedback-button">Send</button>
        </div>
      </div>

      {/* Scribe Login Modal */}
      <div id="scribe-login-modal" className="modal">
        <div className="modal-content">
          <span className="close-button" id="close-scribe-login-modal">&times;</span>
          <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
            <img src="/img/dimyanos_cropped.jpg" alt="Dimyanos the Scribe" style={{ width: '180px', borderRadius: '8px', boxShadow: '0 4px 8px rgba(0,0,0,0.3)' }} />
          </div>
          <h2>Scribe's Entrance</h2>
          <p>Enter your credentials to enter the Scribe's Chamber.</p>
          <form className="scribe-login-form" id="scribe-login-form">
            <input type="email" id="scribe-email" placeholder="Email" required autoComplete="username" />
            <input type="password" id="scribe-password" placeholder="Password" required autoComplete="current-password" />
            <button type="submit" id="scribe-login-btn">Login</button>
            <p id="scribe-login-error" className="error-text hidden"></p>
          </form>
        </div>
      </div>

      {/* Scribe Editor Modal */}
      <div id="scribe-editor-modal" className="modal">
        <div className="modal-content scribe-editor-content">
          <span className="close-button" id="close-scribe-editor-modal">&times;</span>
          <h2>Scribe's Chamber</h2>
          <p id="scribe-editor-ref" style={{ fontSize: '0.8rem', opacity: 0.7, marginBottom: '1rem' }}></p>

          <div id="scribe-editor-metadata" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border-color)' }}>
            <div className="editor-field-group">
              <label>Chapter</label>
              <input type="text" id="edit-chapter" readOnly style={{ padding: '0.5rem', border: '1px solid var(--border-color)', background: 'var(--surface-color)', color: 'var(--text-color)', borderRadius: '4px', opacity: 0.6, cursor: 'not-allowed' }} />
            </div>
            <div className="editor-field-group">
              <label>Stanza Index</label>
              <input type="text" id="edit-stanza" readOnly style={{ padding: '0.5rem', border: '1px solid var(--border-color)', background: 'var(--surface-color)', color: 'var(--text-color)', borderRadius: '4px', opacity: 0.6, cursor: 'not-allowed' }} />
            </div>
            <div className="editor-field-group">
              <label>Reference</label>
              <input type="text" id="edit-reference" readOnly style={{ padding: '0.5rem', border: '1px solid var(--border-color)', background: 'var(--surface-color)', color: 'var(--text-color)', borderRadius: '4px', opacity: 0.6, cursor: 'not-allowed' }} />
            </div>
            <div className="editor-field-group">
              <label>Instruction</label>
              <input type="text" id="edit-instruction" readOnly style={{ padding: '0.5rem', border: '1px solid var(--border-color)', background: 'var(--surface-color)', color: 'var(--text-color)', borderRadius: '4px', opacity: 0.6, cursor: 'not-allowed' }} />
            </div>
          </div>

          <div id="scribe-editor-fields"></div>
          <div className="scribe-editor-actions">
            <select id="scribe-status-select">
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <button id="scribe-save-btn">Save Changes</button>
          </div>
        </div>
      </div>

      {/* Icon Metadata Modal */}
      <div id="icon-metadata-modal" className="modal">
        <div className="modal-content icon-metadata-content">
          <span className="close-button" id="close-icon-metadata-modal">&times;</span>
          <div id="icon-metadata-body">
            <div className="icon-header">
              <h2 id="icon-title-geez" className="ethiopic-label"></h2>
              <p id="icon-title-translit" style={{ fontStyle: 'italic', opacity: 0.8 }}></p>
              <h3 id="icon-title-english"></h3>
            </div>
            <div id="icon-original-images-container" className="icon-images-container"></div>
            <div id="icon-description-container" className="icon-description-section">
              <p id="icon-desc-english"></p>
              <p id="icon-desc-amharic" className="ethiopic-label"></p>
            </div>
            <div id="icon-bible-refs" className="icon-metadata-detail"></div>
            <div id="icon-source-citation" className="icon-source-section"></div>
            <div id="icon-scribe-edit-section" className="hidden" style={{ marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
              <button id="edit-icon-btn" className="settings-button">Edit Icon Metadata (Scribe)</button>
            </div>
          </div>
        </div>
      </div>

      {/* Scribe Icon Editor Modal */}
      <div id="scribe-icon-editor-modal" className="modal">
        <div className="modal-content">
          <span className="close-button" id="close-scribe-icon-editor-modal">&times;</span>
          <h2>Scribe's Icon Chamber</h2>
          <div id="scribe-icon-fields" className="scribe-editor-fields">
            <div className="editor-field-group">
              <label>Description (Amharic)</label>
              <textarea id="edit-icon-desc-amharic" className="ethiopic-label"></textarea>
            </div>
            <div className="editor-field-group">
              <label>Description (English)</label>
              <textarea id="edit-icon-desc-english"></textarea>
            </div>
            <div className="editor-field-group">
              <label>Source / Citation</label>
              <textarea id="edit-icon-source"></textarea>
            </div>
          </div>
          <div className="scribe-editor-actions">
            <button id="scribe-save-icon-btn">Save Icon Metadata</button>
          </div>
        </div>
      </div>

      {/* Eusebius Modal */}
      <div id="eusebius-modal" className="modal">
        <div className="modal-content eusebius-content">
          <span className="close-button" id="close-eusebius-modal">&times;</span>
          <div className="eusebius-body">
            <h2 className="story-inner-title">About the Psalms, according to Eusebius (c. 335 AD)</h2>
            <figure className="modal-image-container">
              <img src="/img/14th-century-intro-to-psalms-folio5r-Ethiopic-Manuscripts-No.6-St-Catherine-Mt-Sinai.jpg" alt="Ethiopic Manuscript Folio 5r" />
              <figcaption>Folio 5r, Ethiopic Manuscript No. 6, St. Catherine's Monastery, Mt. Sinai (14th Century).</figcaption>
            </figure>

            <div className="modal-tabs">
              <button className="modal-tab-btn active" data-lang="english">English<sup><a href="#fn1" id="ref1">[1]</a></sup></button>
              <button className="modal-tab-btn" data-lang="geez">ግእዝ (Ge'ez)<sup><a href="#fn2" id="ref2">[2]</a></sup></button>
              <button className="modal-tab-btn" data-lang="greek">Ελληνικά (Greek)<sup><a href="#fn3" id="ref3">[3]</a></sup></button>
            </div>

            <div className="modal-tab-content">
              <div id="eusebius-english" className="modal-pane active">
                <p>The arrangement of the order of Eusebius the Palestinian (c. 260 - 339 AD), who wrote <i>about</i> the Psalms and its arrangement, according to how it is present <i>and</i> how it was written in the Hebrew, and also how he translated <i>it</i>.</p>
                <p><i>The children of the Hebrews divide the whole book of the Psalms into five parts. The first part runs from the 1st psalm to the 40th; the second part runs from the 41st psalm to the 71st. The third part runs from the 72nd psalm to Psalm 88th; the fourth part runs from the 89th psalm to the 105th; and the fifth part runs from the 106th psalm until the end.</i> There are 19 psalms that are without superscriptions.</p>
                <p>For those whose arrangement is written:</p>
                <ul>
                  <li>72 of David.</li>
                  <li>11 of the Sons of Korah.</li>
                  <li><i>12</i> of Asaph.</li>
                  <li>1 of Ethan the Israelite.</li>
                  <li>2 of Solomon.</li>
                  <li>1 of Moses.</li>
                  <li><i>17</i> which have no name.</li>
                  <li>And <i>15</i> with Hallelujah.</li>
                  <li>And these (<i>19</i>) are those which have no title, but they are written in the book.</li>
                </ul>
                <p>And the sum of all of them is 150. Those which are within the book are of David, specifically those he sang; but there are those by other prophets who prophesied in song. And therefore, that which is in the Hebrew is not all written by David, yet the whole was named the Book of Psalms. <b>And the purpose of this book is the fear of God and keeping distant from evil.</b></p>
              </div>

              <div id="eusebius-geez" className="modal-pane">
                <p className="ethiopic-label">ግጻዌ ሥርዐት ዘአውሳብዮስ ፍልስጥናዊ ዘወ ጽሐፈ መዝሙር ወግጻዌሁ ዘበህልወ ዘከመ ተጽሕፈ ዘበ ዕብራይስጢ ወዘከመ ሂ አዕለወ።</p>
                <p className="ethiopic-label">ወ እለ ኢኮኑ ጽሑፋነ ፲፱።</p>
                <p className="ethiopic-label">ለእለ ጽሑፍ ግጻዌሆሙ ከወዘ። ፻፴ወ፬</p>
                <ul className="ethiopic-label">
                  <li>ዘዳዊት። ፸፪</li>
                  <li>ዘደቂቀ ቆሬ። ፲፪</li>
                  <li>ዘአሳፍ። ፲፪</li>
                  <li>ዘኢታን እስራኤላዊ። ፩</li>
                  <li>ዘሰሎሞን። ፪</li>
                  <li>ዘሙሴ። ፩</li>
                  <li>እለ ስመ አልቦሙ ዘኢታን። ፴፰</li>
                  <li>ወ ዘበ ሃሌ ሉያ። ፳</li>
                </ul>
                <p className="ethiopic-label">ወእሉ እለ ስመ አልቦሙ ወባሕቱ ጽሑፋት በውስተ ወባሕቱ አልቦሙ ስመ ወኢ ይብሉ ዘእገሌ።</p>
                <p className="ethiopic-label">ወክብ ኵሎሙ ፻ወ፶።</p>
                <p className="ethiopic-label">እለ ዘየውስተ ዘዳዊት ባሕቱ ዘዘመረ እለ በካልአን ነቢያት እለ በዘምሮ ተነበዩ ወበእንተዝ ዘበ ዕብራይስጢ አኮ ኵሉ ዘተጽሕፈ ለዳዊት ወኵሉ መጽሐፈ መዝሙር ተሰምየ ወዝንቱ ውእቱ ፍርሀተ እግዚአብሔር ወአርሐቀ እምፀራይ።</p>
              </div>

              <div id="eusebius-greek" className="modal-pane">
                <p>Τῆς βίβλου τῶν Ψαλμῶν ἥδε ἂν εἴη ἡ διαίρεσις, ὡς τὰ ἀκριβῆ τῶν ἀντιγράφων αὐτό τε τὸ Ἑβραϊκὸν περιέχει·</p>
                <p>Εἰς πέντε δὲ μέρη τὴν πᾶσαν τῶν ψαλμῶν βίβλον παῖδες Ἑβραίων διαίρουσιν· πρῶτον, εἰς τοὺς ἀπὸ πρώτου μέχρις τεσσαρακοστοῦ· δεύτερον, εἰς τοὺς ἀπὸ τεσσαρακοστοῦ πρώτου μέχρις ἑβδομηκοστοῦ πρώτου· τρίτον, εἰς τοὺς ἀπὸ ἑβδομηκοστοῦ δευτέρου μέχρις ὀγδοηκοστοῦ ὀγδόου· τέταρτον, εἰς τοὺς ἀπὸ ὀγδοηκοστοῦ ἐνάτου μέχρις ἑκατοστοῦ πέμπτου· πέμπτον, εἰς τοὺς ἀπὸ ἑκατοστοῦ ἕκτου μέχρις τέλους τοῦ βιβλίου.</p>
                <p>Ἀνεπίγραφοι δέ εἰσι ψαλμοὶ ιθʹ</p>
                <p>Τῶν ἐπιγεγραμμένων δέ εἰσιν οὕτως αἱ διαιρέσεις፡</p>
                <ul>
                  <li>τοῦ μὲν Δαυῒδ οβʹ</li>
                  <li>τῶν υἱῶν Κορὲ ιαʹ</li>
                  <li>τοῦ Ἀσὰφ ιβʹ</li>
                  <li>Αἰθὰμ τοῦ Ἰσραηλίτου αʹ</li>
                  <li>Σολομῶντος βʹ</li>
                  <li>Μωϋσέως αʹ</li>
                  <li>ἀνώνυμοι ιζʹ</li>
                  <li>καὶ τῶν εἰς τὸ Ἀλληλούϊα ιεʹ</li>
                </ul>
                <p>Εἰσὶ δὲ ἀνώνυμοι ὅσοι ἐπιγραφὰς μὲν ἔχουσιν, οὐ μὴν δηλοῦσι τίνος εἰσίν.</p>
                <p>ὁμοῦ ρνʹ.</p>
              </div>
            </div>

            <hr className="footnotes-separator" />
            <section className="modal-footnotes">
              <div id="fn1" className="footnote-item">
                <a href="#ref1" className="footnote-backref">1.</a> Bold text indicates phrasing unique to the Ge'ez manuscript above. Italic text indicates historical context preserved in the original Greek but absent from the cited Ge'ez manuscript.
              </div>
              <div id="fn2" className="footnote-item">
                <a href="#ref2" className="footnote-backref">2.</a> Note on Ge'ez Numerals: The internal mathematical counts in this specific manuscript total 177 rather than the standard 150. Specifically, the counts of 38 anonymous Psalms (፴፰) and 20 Hallelujah Psalms (፳) differ from the original Greek which lists 17 and 15 respectively. This is a common occurrence in ancient manuscripts resulting from scribal transcription errors or fading ink over centuries.
              </div>
              <div id="fn3" className="footnote-item">
                <a href="#ref3" className="footnote-backref">3.</a> Greek Translation Reference: "On the Division of the Psalter and Psalms," translated from the Greek by Fr. Justinus.
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Psalm Combinations Modal */}
      <div id="psalm-combinations-modal" className="modal">
        <div className="modal-content psalm-combinations-content">
          <div className="psalm-combinations-header">
            <h2>Typical Psalm Combinations</h2>
            <span className="close-button" id="close-psalm-combinations-modal">&times;</span>
          </div>
          <div className="psalm-combinations-instructions">
            The Fathers teach that if you cannot pray the entire 150 Psalms daily, you may chant a prescribed combination of Psalms or start with a single Psalm. Please consult your Father of Confession when setting a personal prayer rule for yourself. Note that all psalm chapters follow the Septuagint/Ge'ez numbering. Click on one of the options below to select a combination of Psalms to pray.
          </div>
          <div id="psalm-combinations-accordion" className="psalm-combinations-body"></div>
        </div>
      </div>

      {/* Typical Psalms (Misbak) Modal */}
      <div id="typical-psalms-modal" className="modal">
        <div className="modal-content typical-psalms-modal-content">
          <div className="typical-psalms-modal-header">
            <h2>Typical Liturgy Psalm Chants</h2>
            <span className="close-button" id="close-typical-psalms-modal">&times;</span>
          </div>
          <div className="typical-psalms-modal-instructions">
            Select a liturgical Psalm chant (misbak) from the list below. Search by phonetic Ge'ez, Ge'ez script, or Psalm number.
          </div>
          <div className="typical-psalms-search-container">
            <input
              type="text"
              id="typical-psalms-search-input"
              placeholder="Search by phonetic incipit, Ge'ez text, or Psalm ref (e.g. 44:9, 45:9, ፵፬)..."
              aria-label="Search Typical Psalm Chants"
            />
            <div id="typical-psalms-results-count" className="typical-psalms-results-count"></div>
          </div>
          <div id="typical-psalms-list" className="typical-psalms-modal-body"></div>
        </div>
      </div>

      {/* St. Athanasius Modal */}
      <div id="athanasius-modal" className="modal">
        <div className="modal-content athanasius-modal-content">
          <span className="close-button" id="close-athanasius-modal">&times;</span>
          <div className="athanasius-modal-header">
            <h2>📜 St. Athanasius’ Guide to the Psalms</h2>
            <p className="athanasius-subtitle"><i>Saint Athanasius to Marcellinus: On the Interpretation of the Psalms (c. 360 AD)</i></p>
          </div>
          <div className="athanasius-search-container">
            <input type="text" id="athanasius-search-input" placeholder="Search by emotion, trial, prophecy, keyword, or LXX Psalm..." />
          </div>
          <div id="athanasius-category-chips" className="athanasius-category-chips"></div>
          <div id="athanasius-results-count" className="athanasius-results-count"></div>
          <div id="athanasius-prescriptions-list" className="athanasius-prescriptions-list"></div>
        </div>
      </div>

      {/* Changelog Modal */}
      <div id="changelog-modal" className="modal">
        <div className="modal-content changelog-content">
          <span className="close-button" id="close-changelog-modal">&times;</span>
          <div className="changelog-header">
            <h2>Mount of Mercy Changelog</h2>
            <div className="active-badge">Active Maintenance</div>
          </div>
          <p className="changelog-intro">
            Recent updates and improvements to the project. Interested in contributing? Visit our{' '}
            <a href="https://github.com/vineofmary/prayer" target="_blank" rel="noopener noreferrer">GitHub repository</a>.
          </p>
          <div id="changelog-list" className="changelog-list">
            <div className="changelog-loading">Fetching recent updates...</div>
          </div>
        </div>
      </div>

      {/* Miracle of Mary Modal */}
      <div id="miracle-modal" className="modal">
        <div className="modal-content" style={{ maxWidth: '600px', maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
          <span className="close" id="close-miracle-modal">&times;</span>
          <h2 style={{ marginBottom: '0.5rem', fontFamily: "'Aboriginal Serif', serif", textAlign: 'center' }}>
            Miracle of Mary | ተአምረ ማርያም
          </h2>
          <div style={{ marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <input
                type="text"
                id="miracle-search-input"
                className="settings-select"
                placeholder="Search by any words in English, Amharic, or Ge'ez..."
                style={{ flex: 1, padding: '0.5rem', boxSizing: 'border-box', margin: 0 }}
              />
              <button
                type="button"
                id="miracle-voice-detect-btn"
                className="settings-button miracle-voice-detect-btn"
                title="Listen to the reader and automatically identify the Miracle of Mary story"
                style={{ width: 'auto', margin: 0, padding: '0.45rem 0.75rem', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
              >
                <span aria-hidden="true">🎙️</span>
                <span id="miracle-voice-detect-label">Identify by Voice</span>
              </button>
            </div>
            <div id="miracle-voice-status" className="miracle-voice-status hidden"></div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
              <input type="checkbox" id="miracle-most-read-toggle" defaultChecked />
              Show only stories most read in church
            </label>
          </div>
          <div id="miracle-count-text" style={{ fontSize: '0.85rem', opacity: 0.8, marginBottom: '0.5rem', textAlign: 'right' }}></div>
          <div id="miracle-list-container" style={{ overflowY: 'auto', flexGrow: 1, border: '1px solid var(--border-color)', borderRadius: '4px', padding: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}></div>
        </div>
      </div>

      {/* Liturgical Hour & Ethiopian Calendar Info Modal */}
      <div id="calendar-info-modal" className="modal">
        <div className="modal-content calendar-info-modal-content" style={{ maxWidth: '620px', maxHeight: '84vh', overflowY: 'auto' }}>
          <span className="close-button" id="close-calendar-info-modal">&times;</span>
          <h2 id="calendar-info-title" style={{ marginTop: 0, marginBottom: '0.65rem', color: 'var(--accent-color)' }}></h2>
          <div id="calendar-info-body"></div>
        </div>
      </div>

      {/* Bible Translations & Editions Info Modal */}
      <div id="bible-translations-info-modal" className="modal">
        <div className="modal-content bible-translations-modal-content">
          <span className="close-button" id="close-bible-translations-info-modal">&times;</span>
          <h2>Bible Translations &amp; Editions</h2>
          <div className="bible-translations-intro">
            <strong>Mount of Mercy (ደብረ ምሕረት)</strong> is a non-commercial parish liturgical and educational service providing verse-by-verse Scripture projection and study alongside the prayers of the Ethiopian Orthodox Tewahedo Church. Below are the attributions and edition details for the Scripture texts available in this app.
          </div>

          <div className="bible-edition-section">
            <h3>English</h3>
            <div className="bible-edition-item">
              <span className="bible-edition-badge">NKJV1982</span>
              <strong>New King James Version (66 Books):</strong> Scripture quotations marked (NKJV) are taken from the New King James Version®. Copyright © 1982 by Thomas Nelson. Used for non-commercial parish liturgical display and educational reference. All rights reserved.
            </div>
            <div className="bible-edition-item">
              <span className="bible-edition-badge">KJV1611</span>
              <strong>King James Version (66 Books + Apocryphya):</strong> Authorized King James Version of the Holy Bible (1611 / 1769 Oxford standardized text).
            </div>
            <div className="bible-edition-item">
              <span className="bible-edition-badge">OSB</span>
              <strong>Orthodox Study Bible (Psalm Numbering Only):</strong> Septuagint (LXX) Psalm numbering is cited alongside Masoretic Psalm numbering.
            </div>
          </div>

          <div className="bible-edition-section">
            <h3>Ge&apos;ez | <span className="ethiopic-label">ግእዝ</span></h3>
            <div className="bible-edition-item">
              <span className="bible-edition-badge ethiopic-label">ግእዝ1980 (Septuagint)</span>
              <strong>Psalms &amp; Songs of the Prophets (<span className="ethiopic-label">መዝሙረ ዳዊት ወመኃልየ ነቢያት</span>) from 1980 ዓ.ም. (1988 A.D.):</strong> Ge&apos;ez Psalms and Songs of the Prophets arranged according to the Septuagint (LXX) chapter and verse numbering.
            </div>
            <div className="bible-edition-item">
              <span className="bible-edition-badge ethiopic-label">ግእዝ1980 (Masoretic)</span>
              <strong>Ge&apos;ez Bible (89 Books) (<span className="ethiopic-label">መጽሐፍ ቅዱስ በግእዝ</span>) from 1980 ዓ.ም. (1988 A.D.):</strong> Compiled by the Ethiopian Orthodox Tewahedo Church Scholars&apos; Council (<span className="ethiopic-label">ሊቃውንት ጉባኤ</span>) and published with <i>Tensae Zegubae</i> Press and the Bible Society of Ethiopia (<span className="ethiopic-label">የኢትዮጵያ መጽሐፍ ቅዱስ ማኅበር</span>). Contains the broader EOTC canon which includes the 81-book canon (containing <i>Jubilees</i>, <i>Enoch</i>, 1–3 Ethiopic <i>Meqabyan</i>, <i>Ezra Sutuel</i>, <i>Ezra Kal&apos;e</i>, and <i>Teref Ermias</i>) plus <i>Josippon</i> (<span className="ethiopic-label">ዮሴፍ ወልደ ኮርዮን</span>) and all 8 Apostolic Church Order books of the broader New Testament (<span className="ethiopic-label">ሥርዓተ ጽዮን፣ ትእዛዝ፣ ግጽው፣ አብጥሊስ፣ ፩ ወ፪ ኪዳን፣ ዲድስቅልያ፣ ቀሌምንጦስ</span>). Its Proverbs and Psalms follow the Masoretic chapter and verse numbering.
            </div>
            <div className="bible-edition-item">
              <span className="bible-edition-badge ethiopic-label">ግእዝ2014</span>
              <strong>Ge&apos;ez New Testament (27 Books) (<span className="ethiopic-label">ሐዲስ ኪዳን በግእዝ</span>) from 2014 ዓ.ም. (2022 A.D.):</strong> Standardized critical edition prepared jointly by the Bible Society of Ethiopia (<span className="ethiopic-label">የኢትዮጵያ መጽሐፍ ቅዱስ ማኅበር</span>), the Ethiopian Orthodox Tewahedo Church, and partner churches. Copyright © Bible Society of Ethiopia.
            </div>
            <div className="bible-edition-item">
              <span className="bible-edition-badge ethiopic-label">ግእዝ1694</span>
              <strong>Psalterium Davidis Aethiopice (Psalms Only) from 1694 ዓ.ም. / 1701 A.D.:</strong> Historical critical edition of the Ge&apos;ez Psalms of David edited by Hiob Ludolf and Abba Gorgoryos (Germany, 1701 A.D.).
            </div>
            <div className="bible-edition-item">
              <span className="bible-edition-badge ethiopic-label">ግእዝ1845</span>
              <strong>Biblia Veteris Testamenti Aethiopica (8 Books) from 1845 ዓ.ም. / 1853 A.D.:</strong> Historical critical edition of the Ge&apos;ez Octateuch (first 8 books of the Bible), edited by August Dillmann (Germany, 1853 A.D.).
            </div>
          </div>

          <div className="bible-edition-section">
            <h3>Amharic | <span className="ethiopic-label">አማርኛ</span></h3>
            <div className="bible-edition-item">
              <span className="bible-edition-badge ethiopic-label">አም2000</span>
              <strong>Millennium 89-book Amharic Bible (<span className="ethiopic-label">ሰማንያ አሐዱ መጽሐፍ ቅዱስ</span>) from 2000 ዓ.ም. / 2007 A.D.:</strong> Translated from Ge&apos;ez and the Septuagint (LXX) by the Joint Commission of the Ethiopian Orthodox Tewahedo Church and the Bible Society of Ethiopia, containing the broader EOTC canon (including <i>Jubilees</i>, <i>Enoch</i>, 1–3 Ethiopic <i>Meqabyan</i>, <i>Josippon</i>, and the 8 Apostolic Church Order books). Copyright © <span className="ethiopic-label">የኢትዮጵያ መጽሐፍ ቅዱስ ማኅበር</span> / Bible Society of Ethiopia (<a href="https://ethiopia.global.bible" target="_blank" rel="noopener noreferrer">ethiopia.global.bible</a>).
            </div>
            <div className="bible-edition-item">
              <span className="bible-edition-badge ethiopic-label">አም1954</span>
              <strong>Haile Selassie I 66-book Amharic Bible (<span className="ethiopic-label">መጽሐፍ ቅዱስ — ቀዳማዊ ኃይለ ሥላሴ</span>, 1954 ዓ.ም. / 1962 A.D.):</strong> Revised Amharic translation originally published in 1954 E.C. under the patronage of Emperor Haile Selassie I and the Ethiopian Orthodox Tewahedo Church; digital editions maintained by the Bible Society of Ethiopia.
            </div>
          </div>

          <div className="bible-edition-section">
            <h3>Tigrinya | <span className="ethiopic-label">ትግርኛ</span></h3>
            <div className="bible-edition-item">
              <span className="bible-edition-badge">1997 ዓ.ም.</span>
              <strong>Tigrinya Bible (66 Books) (<span className="ethiopic-label">መጽሓፍ ቅዱስ</span>, 1997 ዓ.ም. / 2004–2005 A.D.):</strong> Published by the Bible Society of Ethiopia and the Bible Society of Eritrea in partnership with the United Bible Societies (UBS). Copyright © Bible Society of Ethiopia / Bible Society of Eritrea.
            </div>
          </div>

          <div className="bible-edition-section">
            <h3>Spanish | Español</h3>
            <div className="bible-edition-item">
              <span className="bible-edition-badge">2010 RVG</span>
              <strong>Reina Valera Gómez (66 Books) from 2010 A.D.:</strong> Translated and revised by Dr. Humberto Gómez Caballero (Matamoros, Tamaulipas, México). Used for non-commercial ministry and liturgical reference.
            </div>
          </div>

          <div className="bible-edition-section">
            <h3>Coptic | ϯⲙⲉⲧⲣⲉⲙⲛ̀ⲭⲏⲙⲓ</h3>
            <div className="bible-edition-item">
              <span className="bible-edition-badge">2025 Bohairic</span>
              <strong>Bohairic Coptic Psalter (Psalms Only) from 2025 A.D.:</strong> Digitized Bohairic Coptic Psalms corpus provided by the <a href="https://copticscriptorium.org" target="_blank" rel="noopener noreferrer">Coptic Scriptorium</a> project under the Creative Commons Attribution 4.0 International License (CC BY 4.0).
            </div>
          </div>

          <div className="bible-fair-use-box">
            <h4>Non-Commercial Liturgical &amp; Educational Use Notice</h4>
            <p style={{ margin: 0 }}>
              This application is 100% free, contains no advertisements, subscriptions, or commercial monetization, and is maintained by parish volunteers for liturgical projection, worship, and catechetical study. Scripture passages are displayed in liturgical cards one verse/slide at a time.
            </p>
          </div>
        </div>
      </div>

      {/* Full-Portrait Lightbox Overlay */}
      <div id="hierarchy-photo-lightbox" className="hierarchy-photo-lightbox" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="hierarchy-lightbox-title">
        <div className="hierarchy-lightbox-dialog">
          <button type="button" className="hierarchy-lightbox-close" id="close-hierarchy-lightbox" aria-label="Close full portrait">&times;</button>
          <img id="hierarchy-lightbox-img" alt="" className="hierarchy-lightbox-img" />
          <div className="hierarchy-lightbox-caption">
            <div id="hierarchy-lightbox-title" className="hierarchy-lightbox-title"></div>
            <div id="hierarchy-lightbox-role" className="hierarchy-lightbox-role"></div>
          </div>
        </div>
      </div>

      {/* Modal Backdrop */}
      <div id="modal-backdrop"></div>
    </>
  );
};
